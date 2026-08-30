import os
import json
import uuid
import threading
from datetime import datetime
from flask import Flask, request, jsonify, send_from_directory, session
from flask_cors import CORS

from models import ModelRegistry
from survey_processing import build_model_features, get_risk_factors
from advice_validation import validate_survey_input
from wellbeing_advice import generate_recommendations, generate_llm_recommendations_sync
from store import (
    init_db, save_checkin, get_all_checkins, get_checkin_by_id_for_user,
    get_checkin_count, delete_all_checkins,
    create_user, verify_user, get_connection,
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.dirname(BASE_DIR)

app = Flask(__name__, static_folder='../frontend/dist', static_url_path='')

# Persist a secret key so sessions survive backend restarts.
_secret_file = os.path.join(BASE_DIR, '.secret_key')
if os.path.exists(_secret_file):
    with open(_secret_file, 'r') as f:
        app.secret_key = f.read().strip()
else:
    import secrets as _secrets
    app.secret_key = _secrets.token_hex(32)
    with open(_secret_file, 'w') as f:
        f.write(app.secret_key)

CORS(app, supports_credentials=True)

# Cookie settings for session auth (dev-friendly: SameSite=Lax, not Secure).
app.config['SESSION_COOKIE_HTTPONLY'] = True
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['SESSION_COOKIE_SECURE'] = False

_db_initialized = False
_db_lock = threading.Lock()
_model_lock = threading.Lock()


def _check_db_tables():
    try:
        conn = get_connection()
        row = conn.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='users'").fetchone()
        conn.close()
        return row is not None
    except Exception:
        return False


@app.before_request
def ensure_db():
    global _db_initialized
    if not _db_initialized:
        with _db_lock:
            if not _db_initialized:
                init_db()
                _db_initialized = True
    else:
        if not _check_db_tables():
            with _db_lock:
                if not _check_db_tables():
                    init_db()

registry = None


def get_registry():
    global registry
    if registry is None:
        with _model_lock:
            if registry is None:
                registry = ModelRegistry(MODEL_DIR)
    return registry


def login_required(f):
    from functools import wraps
    @wraps(f)
    def decorated(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Authentication required'}), 401
        return f(*args, **kwargs)
    return decorated


def _build_checkin_record(survey_data, stress_result, health_result, risk_factors, recommendations):
    stress_numeric = {'Low': 1, 'Moderate': 2, 'High': 3}.get(stress_result['stress_level'], 2)
    health_numeric = 0 if health_result['health_risk'] == 'Healthy' else 1

    return {
        'id': str(uuid.uuid4())[:8],
        'user_id': session.get('user_id'),
        'timestamp': datetime.now().isoformat(),
        'stress_level': stress_result['stress_level'],
        'stress_probabilities': stress_result.get('probabilities', {}),
        'health_risk': health_result['health_risk'],
        'health_probabilities': health_result.get('probabilities', {}),
        'stress_numeric': stress_numeric,
        'health_numeric': health_numeric,
        'risk_factors': risk_factors[:5],
        'recommendations': recommendations,
        'survey_snapshot': {
            'age_group': survey_data.get('age_group', ''),
            'gender': survey_data.get('gender', ''),
            'role': survey_data.get('role', ''),
        },
    }


def _run_prediction(survey_data, use_llm=False):
    features = build_model_features(survey_data)
    reg = get_registry()
    stress_result = reg.predict_stress(features)
    health_result = reg.predict_health_risk(features)
    risk_factors = get_risk_factors(survey_data)

    if use_llm:
        try:
            recommendations = generate_llm_recommendations_sync(
                stress_result['stress_level'], health_result['health_risk'],
                risk_factors, survey_data,
            )
        except Exception as e:
            print(f"LLM error: {e}")
            recommendations = generate_recommendations(
                stress_result['stress_level'], health_result['health_risk'], risk_factors,
            )
    else:
        recommendations = generate_recommendations(
            stress_result['stress_level'], health_result['health_risk'], risk_factors,
        )

    record = _build_checkin_record(
        survey_data, stress_result, health_result, risk_factors, recommendations,
    )
    save_checkin(record)
    return record


@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.json
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    username = data.get('username', '').strip()
    email = data.get('email', '').strip()
    password = data.get('password', '')
    display_name = data.get('display_name', '').strip()

    if not username or not email or not password:
        return jsonify({'error': 'Username, email, and password are required'}), 400

    if len(username) < 3:
        return jsonify({'error': 'Username must be at least 3 characters'}), 400

    if len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters'}), 400

    if '@' not in email:
        return jsonify({'error': 'Please enter a valid email address'}), 400

    user = create_user(username, email, password, display_name)
    if not user:
        return jsonify({'error': 'Username or email already exists'}), 409

    session['user_id'] = user['id']
    session['username'] = user['username']
    return jsonify({'message': 'Account created', 'user': user}), 201


@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    username = data.get('username', '').strip()
    password = data.get('password', '')

    if not username or not password:
        return jsonify({'error': 'Username and password are required'}), 400

    user = verify_user(username, password)
    if not user:
        return jsonify({'error': 'Invalid username or password'}), 401

    session['user_id'] = user['id']
    session['username'] = user['username']
    return jsonify({'message': 'Logged in', 'user': user})


@app.route('/api/auth/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'message': 'Logged out'})


@app.route('/api/auth/me', methods=['GET'])
def get_me():
    if 'user_id' not in session:
        return jsonify({'user': None})
    return jsonify({
        'user': {
            'id': session['user_id'],
            'username': session['username'],
        }
    })


@app.route('/api/predict', methods=['POST'])
@login_required
def predict():
    survey_data = request.json
    if not survey_data:
        return jsonify({'error': 'No survey data provided'}), 400

    check = validate_survey_input(survey_data)
    if not check['ok']:
        return jsonify({'error': 'Invalid survey data', 'details': check['errors']}), 422

    record = _run_prediction(survey_data, use_llm=False)
    print(f"Saved checkin {record['id']} to SQLite")
    return jsonify(record)


@app.route('/api/predict/async-recommendations', methods=['POST'])
@login_required
def predict_with_llm():
    survey_data = request.json
    if not survey_data:
        return jsonify({'error': 'No survey data provided'}), 400

    check = validate_survey_input(survey_data)
    if not check['ok']:
        return jsonify({'error': 'Invalid survey data', 'details': check['errors']}), 422

    record = _run_prediction(survey_data, use_llm=True)
    print(f"Saved checkin {record['id']} to SQLite (LLM)")
    return jsonify(record)


@app.route('/api/history', methods=['GET'])
@login_required
def get_history():
    user_id = session.get('user_id')
    history = get_all_checkins(user_id)
    return jsonify(history)


@app.route('/api/history/<checkin_id>', methods=['GET'])
@login_required
def get_checkin(checkin_id):
    record = get_checkin_by_id_for_user(checkin_id, session.get('user_id'))
    if record:
        return jsonify(record)
    return jsonify({'error': 'Check-in not found'}), 404


@app.route('/api/history', methods=['DELETE'])
@login_required
def clear_history():
    user_id = session.get('user_id')
    delete_all_checkins(user_id)
    return jsonify({'message': 'History cleared'})


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'service': 'NeuroCare API',
        'database': 'SQLite',
        'total_checkins': get_checkin_count(),
    })


@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_frontend(path):
    dist_dir = os.path.join(os.path.dirname(BASE_DIR), 'frontend', 'dist')
    if path and os.path.exists(os.path.join(dist_dir, path)):
        return send_from_directory(dist_dir, path)
    return send_from_directory(dist_dir, 'index.html')


if __name__ == '__main__':
    print("Starting NeuroCare backend...")
    reg = get_registry()
    print("All systems ready.")
    app.run(host='0.0.0.0', port=5000, debug=os.getenv('FLASK_DEBUG', 'false').lower() == 'true')
