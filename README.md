# NeuroCare — Mental Wellness Assessment System

An AI/ML-powered mental wellness check-in web app. Users complete a short survey and receive a personalised report predicting their **stress level** (Low / Moderate / High) and **health-risk classification** (Healthy / At Risk), along with supportive, non-diagnostic recommendations.

## Tech Stack

| Layer | Technologies |
|---|---|
| **Data Science** | Python, pandas, numpy, scikit-learn, XGBoost, imbalanced-learn (SMOTE), matplotlib, seaborn, Jupyter |
| **Backend** | Python, Flask, Flask-CORS, SQLite, python-dotenv, requests, Google Gemini API (optional) |
| **Frontend** | React 18, Vite 5, React Router 6, Chart.js (react-chartjs-2), CSS |

## How It Works

1. **ML training** — `NeuroCare_Stress_Health_Prediction.ipynb` cleans a 957-row survey dataset, engineers 0–4 risk scores per wellbeing area, trains and compares several classifiers, then saves the best ones as `.pkl` model bundles.
2. **Backend** — `backend/server.py` (Flask) loads the models, exposes a REST API for auth, prediction, and check-in history, and persists data to SQLite (`backend/neurocare.db`).
3. **Frontend** — `frontend/` (React) renders a 6-section survey, the results/advice screen, a trends dashboard, and a wellness hub with interactive games.

## Requirements

- **Python 3.9+**
- **Node.js 18+** and npm

## Setup & Run

### Option A — Quick start (recommended)

Double-click **`StartNeuroCare.bat`** (or **`start.bat`**). It installs dependencies and launches both servers:

- Frontend: http://localhost:3000
- Backend: http://localhost:5000

Then open http://localhost:3000 in your browser.

### Option B — Manual

**1. Backend**

```bash
cd backend
pip install -r requirements.txt
python server.py
```

**2. Frontend** (in a second terminal)

```bash
cd frontend
npm install
npm run dev
```

**3. Build frontend for production** (optional)

```bash
./build_frontend.bat
```

The Flask server also serves the built frontend from `frontend/dist`.

## Configuration

- Backend ports and the Gemini API key are read from a `.env` file in the project root.
- Copy `.env.example` to `.env` and, if you want **LLM-personalised recommendations**, set `GOOGLE_API_KEY`.
- Without a key the app still works fully using the offline rule-based recommendation engine.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in (session) |
| POST | `/api/auth/logout` | Log out |
| GET | `/api/auth/me` | Current user |
| POST | `/api/predict` | Run models (rule-based advice) |
| POST | `/api/predict/async-recommendations` | Run models + LLM advice |
| GET | `/api/history` | List check-ins |
| GET | `/api/history/<id>` | Single check-in |
| DELETE | `/api/history` | Clear history |
| GET | `/api/health` | Service health |

## Validation

To confirm every frontend survey option is covered by the backend risk tables (prevents silent neutral scoring), run:

```bash
cd backend
python survey_validation.py
```

## Project Structure

```
├─ NeuroCare_Stress_Health_Prediction.ipynb   # ML development notebook
├─ NeuroCare Mental Wellness Assessment Survey.csv  # raw dataset
├─ neurocare_cleaned_renamed.csv              # cleaned dataset
├─ neurocare_stress_model.pkl / .joblib       # stress model artifacts
├─ neurocare_health_risk_model.pkl / .joblib  # health model artifacts
├─ neurocare_model_metadata.json              # model metadata
├─ requirements.txt                           # full dependencies
├─ start.bat / StartNeuroCare.bat / build_frontend.bat
├─ backend/
│  ├─ server.py             # Flask app + routes
│  ├─ models.py             # model loading & prediction
│  ├─ survey_processing.py  # risk scoring + feature building
│  ├─ survey_validation.py  # option-coverage guard
│  ├─ wellbeing_advice.py   # rule-based + LLM advice
│  ├─ advice_validation.py  # input/output validation
│  ├─ store.py              # SQLite persistence
│  └─ requirements.txt      # backend runtime deps
└─ frontend/
   ├─ package.json / vite.config.js / index.html
   └─ src/
      ├─ main.jsx / App.jsx
      ├─ context/  hooks/  api/  config/
      ├─ pages/    # Home, Login, Signup, CheckIn, Dashboard, WellnessHub
      └─ components/  # checkin, outcomes, advice, dashboard, games, layout
```

## Notes & Disclaimer

NeuroCare is a **wellness screening tool, not a medical diagnostic device**. It provides supportive guidance and should not replace professional mental-health care.
