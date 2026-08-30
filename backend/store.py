import sqlite3
import json
import os
import uuid
import hashlib
import secrets
from datetime import datetime

# The database lives next to this file as `neurocare.db`.
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'neurocare.db')


def get_connection():
    """Open a connection with row access by name, WAL mode, and foreign-key
    enforcement enabled. Foreign keys are off by default in SQLite, so we
    explicitly turn them on for every connection to keep referential integrity."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


# The current schema version. Bump this whenever the schema changes and add a
# matching migration below so existing databases are upgraded in place.
SCHEMA_VERSION = 1


def init_db():
    conn = get_connection()

    conn.executescript('''
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            salt TEXT NOT NULL,
            display_name TEXT,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS checkins (
            id TEXT PRIMARY KEY,
            user_id TEXT,
            timestamp TEXT NOT NULL,
            stress_level TEXT NOT NULL,
            stress_probabilities TEXT,
            health_risk TEXT NOT NULL,
            health_probabilities TEXT,
            stress_numeric INTEGER,
            health_numeric INTEGER,
            risk_factors TEXT,
            recommendations TEXT,
            survey_snapshot TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_checkins_timestamp ON checkins(timestamp);
        CREATE INDEX IF NOT EXISTS idx_checkins_user_id ON checkins(user_id);

        CREATE TABLE IF NOT EXISTS schema_migrations (
            version INTEGER PRIMARY KEY
        );
    ''')

    # Lightweight version tracker so schema changes can be applied cleanly to
    # databases that already exist on disk.
    current = conn.execute('SELECT COALESCE(MAX(version), 0) FROM schema_migrations').fetchone()[0]
    if current < SCHEMA_VERSION:
        for version in range(current + 1, SCHEMA_VERSION + 1):
            _apply_migration(conn, version)
            conn.execute('INSERT INTO schema_migrations (version) VALUES (?)', (version,))

    conn.commit()
    conn.close()
    print(f"SQLite database ready at: {DB_PATH}")


def _apply_migration(conn, version):
    if version == 1:
        return


def _hash_password(password: str, salt: str) -> str:
    """Derive a password hash using PBKDF2 (SHA-256, 100k iterations)."""
    return hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), 100000).hex()


def create_user(username: str, email: str, password: str, display_name: str = None) -> dict:
    """Create a new account. Returns the public user dict, or None if the
    username/email is already taken."""
    conn = get_connection()
    existing = conn.execute(
        'SELECT id FROM users WHERE username = ? OR email = ?',
        (username, email)
    ).fetchone()
    if existing:
        conn.close()
        return None

    user_id = str(uuid.uuid4())[:8]
    salt = secrets.token_hex(16)
    password_hash = _hash_password(password, salt)
    now = datetime.now().isoformat()

    conn.execute(
        'INSERT INTO users (id, username, email, password_hash, salt, display_name, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        (user_id, username, email, password_hash, salt, display_name or username, now)
    )
    conn.commit()
    conn.close()
    return {'id': user_id, 'username': username, 'email': email, 'display_name': display_name or username}


def verify_user(username: str, password: str) -> dict | None:
    """Check a username/password pair. Returns the public user dict on
    success, or None if the credentials are wrong."""
    conn = get_connection()
    row = conn.execute('SELECT * FROM users WHERE username = ?', (username,)).fetchone()
    conn.close()
    if not row:
        return None
    password_hash = _hash_password(password, row['salt'])
    if password_hash != row['password_hash']:
        return None
    return {
        'id': row['id'],
        'username': row['username'],
        'email': row['email'],
        'display_name': row['display_name'],
    }


def save_checkin(record: dict):
    conn = get_connection()
    conn.execute('''
        INSERT INTO checkins (
            id, user_id, timestamp, stress_level, stress_probabilities,
            health_risk, health_probabilities, stress_numeric, health_numeric,
            risk_factors, recommendations, survey_snapshot
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        record['id'],
        record.get('user_id'),
        record['timestamp'],
        record['stress_level'],
        json.dumps(record.get('stress_probabilities', {})),
        record['health_risk'],
        json.dumps(record.get('health_probabilities', {})),
        record.get('stress_numeric', 2),
        record.get('health_numeric', 0),
        json.dumps(record.get('risk_factors', [])),
        json.dumps(record.get('recommendations', {})),
        json.dumps(record.get('survey_snapshot', {})),
    ))
    conn.commit()
    conn.close()


def get_all_checkins(user_id: str = None) -> list:
    conn = get_connection()
    if user_id:
        rows = conn.execute('SELECT * FROM checkins WHERE user_id = ? ORDER BY timestamp DESC', (user_id,)).fetchall()
    else:
        rows = conn.execute('SELECT * FROM checkins ORDER BY timestamp DESC').fetchall()
    conn.close()
    return [_row_to_dict(row) for row in rows]


def get_checkin_by_id(checkin_id: str) -> dict | None:
    conn = get_connection()
    row = conn.execute('SELECT * FROM checkins WHERE id = ?', (checkin_id,)).fetchone()
    conn.close()
    if row:
        return _row_to_dict(row)
    return None


def get_checkin_by_id_for_user(checkin_id: str, user_id: str) -> dict | None:
    """Fetch a single check-in that belongs to a specific user.

    This prevents one logged-in user from reading another user's records via
    a guessed check-in id. Returns None when the record is missing *or* owned
    by a different account.
    """
    conn = get_connection()
    row = conn.execute(
        'SELECT * FROM checkins WHERE id = ? AND user_id = ?',
        (checkin_id, user_id),
    ).fetchone()
    conn.close()
    if row:
        return _row_to_dict(row)
    return None


def delete_all_checkins(user_id: str = None):
    conn = get_connection()
    if user_id:
        conn.execute('DELETE FROM checkins WHERE user_id = ?', (user_id,))
    else:
        conn.execute('DELETE FROM checkins')
    conn.commit()
    conn.close()


def get_checkin_count(user_id: str = None) -> int:
    conn = get_connection()
    if user_id:
        count = conn.execute('SELECT COUNT(*) FROM checkins WHERE user_id = ?', (user_id,)).fetchone()[0]
    else:
        count = conn.execute('SELECT COUNT(*) FROM checkins').fetchone()[0]
    conn.close()
    return count


def _row_to_dict(row) -> dict:
    return {
        'id': row['id'],
        'user_id': row['user_id'],
        'timestamp': row['timestamp'],
        'stress_level': row['stress_level'],
        'stress_probabilities': json.loads(row['stress_probabilities'] or '{}'),
        'health_risk': row['health_risk'],
        'health_probabilities': json.loads(row['health_probabilities'] or '{}'),
        'stress_numeric': row['stress_numeric'],
        'health_numeric': row['health_numeric'],
        'risk_factors': json.loads(row['risk_factors'] or '[]'),
        'recommendations': json.loads(row['recommendations'] or '{}'),
        'survey_snapshot': json.loads(row['survey_snapshot'] or '{}'),
    }
