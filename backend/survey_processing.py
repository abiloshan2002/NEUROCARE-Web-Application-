"""
survey_processing.py
======================
Turns a user's raw survey answers into the structured features our
machine-learning models were trained on.

There are two outputs we care about:

1. `build_model_features()` - a flat dictionary of every input column the
   stress model and health-risk model expect. Categorical answers are passed
   through as text, while numeric answers and the engineered risk scores are
   converted to numbers.

2. `get_risk_factors()` - a human-readable list of the lifestyle areas the
   user appears to be struggling with, based on a simple 0-4 risk scoring.
"""

import numpy as np
import pandas as pd


# --------------------------------------------------------------------------
# Risk scoring tables
# --------------------------------------------------------------------------
# Each table maps the exact answer options shown in the survey to a risk
# score from 0 (healthy) to 4 (concerning). A missing/unknown answer falls
# back to a neutral score of 2 so we never crash on unexpected input.
#
# NOTE: These keys MUST match the answer strings used in
# `frontend/src/config/surveyConfig.js`, because those are the values the
# models were trained on.

FREQUENCY_RISK = {
    'Never': 0, 'Rarely': 1, 'Once a month': 1, 'Weekly': 2, 'Sometimes': 2,
    'Several times a week': 3, 'Often': 3, 'Daily': 4, 'Almost always': 4,
    'Almost daily': 4
}

SLEEP_RISK = {
    'More than 8 hrs': 0, '7-8 hrs': 0, '6-7 hrs': 1, '4-5 hrs': 3, 'Less than 4 hrs': 4
}

CONSISTENCY_RISK = {
    'Very consistent': 0, 'Mostly consistent': 1,
    'Somewhat inconsistent': 2, 'Very inconsistent': 4
}

RESTED_RISK = {
    'Almost always': 0, 'Often': 1, 'Sometimes': 2, 'Rarely': 3, 'Never': 4
}

RELAX_RISK = {
    'Very easily': 0, 'Easily': 1, 'With some difficulty': 2,
    'With much difficulty': 3, 'Unable to relax': 4
}

EXERCISE_RISK = {
    'Every day': 0, '5-6 days': 0, '3-4 days': 1, '1-2 days': 2, '0 days': 4
}

SOCIAL_RISK = {
    'Very high': 0, 'High': 1, 'Moderate': 2, 'Low': 3, 'Very low': 4
}

SCREEN_RISK = {
    'Less than 1 hr': 0, '1-2 hrs': 0, '3-4 hrs': 1, '5-6 hrs': 2, 'More than 6 hrs': 3
}

SOCIAL_MEDIA_RISK = {
    'Rarely / never': 0, 'Rarely': 0, 'Once or twice': 1, '3-5 times': 2,
    'Frequently throughout day': 3, 'Constantly': 4
}


def _safe_float(val) -> float:
    """Convert a value to a float, defaulting to a neutral 3.0 on error."""
    try:
        return float(val)
    except (ValueError, TypeError):
        return 3.0


def compute_risk_features(survey_data: dict) -> dict:
    """Derive a 0-4 risk score for each wellbeing area from the survey answers.

    Some answers (like workload, mood, coping) are Likert scales where a
    higher raw number already means "healthier", so we invert them with
    `5 - answer` to keep higher = more risk.
    """
    risk = {}

    # Sleep
    risk['sleep_hours_risk'] = SLEEP_RISK.get(survey_data.get('sleep_hours', ''), 2)
    risk['sleep_consistency_risk'] = CONSISTENCY_RISK.get(
        survey_data.get('sleep_schedule_consistency', ''), 2)
    risk['sleep_disturbance_risk'] = FREQUENCY_RISK.get(
        survey_data.get('sleep_disturbance_frequency', ''), 2)
    risk['not_rested_risk'] = RESTED_RISK.get(
        survey_data.get('rested_after_waking', ''), 2)

    # Workload & study pressure
    risk['deadline_risk'] = FREQUENCY_RISK.get(
        survey_data.get('deadline_pressure_frequency', ''), 2)
    risk['workload_risk'] = 5 - _safe_float(survey_data.get('workload_manageability', 3))
    risk['overtime_risk'] = FREQUENCY_RISK.get(survey_data.get('overtime_frequency', ''), 2)

    # Mood & emotions
    risk['low_mood_risk'] = 5 - _safe_float(survey_data.get('overall_mood', 3))
    risk['overwhelmed_risk'] = FREQUENCY_RISK.get(
        survey_data.get('overwhelmed_frequency', ''), 2)
    risk['relax_risk'] = RELAX_RISK.get(survey_data.get('relax_ability', ''), 2)
    risk['exhaustion_risk'] = _safe_float(
        survey_data.get('emotional_exhaustion', 3)) - 1

    # Lifestyle
    risk['exercise_risk'] = EXERCISE_RISK.get(survey_data.get('exercise_days', ''), 2)
    risk['social_risk'] = SOCIAL_RISK.get(survey_data.get('social_interaction', ''), 2)
    risk['screen_risk'] = SCREEN_RISK.get(survey_data.get('screen_time', ''), 2)
    risk['social_media_risk'] = SOCIAL_MEDIA_RISK.get(
        survey_data.get('social_media_frequency', ''), 2)

    # Coping & physical symptoms
    risk['coping_risk'] = 5 - _safe_float(survey_data.get('coping_ability', 3))
    risk['physical_symptom_risk'] = FREQUENCY_RISK.get(
        survey_data.get('physical_stress_symptoms', ''), 2)

    return risk


def build_model_features(survey_data: dict) -> dict:
    """Build the full feature dictionary each model expects.

    The output contains:
      - every categorical column as its raw text value,
      - the numeric Likert columns as floats,
      - plus the engineered risk scores (they are both needed by the models
        and useful for the recommendations logic).
    """
    features = {}

    # Text (categorical) answers - the models encode these with one-hot.
    categorical_fields = [
        'age_group', 'gender', 'role', 'shift_type', 'sleep_hours',
        'sleep_schedule_consistency', 'sleep_disturbance_frequency',
        'rested_after_waking', 'weekly_work_study_hours',
        'deadline_pressure_frequency', 'overtime_frequency',
        'overwhelmed_frequency', 'relax_ability', 'exercise_days',
        'social_interaction', 'screen_time', 'social_media_frequency',
        'stress_level_raw', 'physical_stress_symptoms', 'stress_relief_practices',
    ]
    for field in categorical_fields:
        val = survey_data.get(field, '')
        # Multi-select answers arrive as a list - flatten to a comma string.
        if isinstance(val, list):
            val = ', '.join(val) if val else ''
        features[field] = val

    # Numeric Likert answers.
    numeric_fields = [
        'workload_manageability', 'overall_mood',
        'emotional_exhaustion', 'coping_ability',
    ]
    for field in numeric_fields:
        features[field] = _safe_float(survey_data.get(field, 3))

    # Engineered risk scores.
    features.update(compute_risk_features(survey_data))

    return features


def get_risk_factors(survey_data: dict) -> list:
    """Return the user's noteworthy risk areas as a readable list.

    Each entry is a dict with a friendly label, a score, and a severity
    ('high' for scores of 3+, 'medium' for scores of 2+). Results are sorted
    so the biggest concern comes first.
    """
    risk = compute_risk_features(survey_data)

    risk_labels = {
        'sleep_hours_risk': 'Poor sleep duration',
        'sleep_consistency_risk': 'Inconsistent sleep schedule',
        'sleep_disturbance_risk': 'Frequent sleep disturbances',
        'not_rested_risk': 'Not feeling rested',
        'deadline_risk': 'High deadline pressure',
        'workload_risk': 'Unmanageable workload',
        'overtime_risk': 'Frequent overtime',
        'low_mood_risk': 'Low mood',
        'overwhelmed_risk': 'Feeling overwhelmed',
        'relax_risk': 'Difficulty relaxing',
        'exhaustion_risk': 'Emotional exhaustion',
        'exercise_risk': 'Insufficient exercise',
        'social_risk': 'Low social interaction',
        'screen_risk': 'Excessive screen time',
        'social_media_risk': 'Excessive social media use',
        'coping_risk': 'Low coping ability',
        'physical_symptom_risk': 'Physical stress symptoms',
    }

    factors = []
    for key, label in risk_labels.items():
        score = risk.get(key, 0)
        if score >= 3:
            factors.append({'factor': label, 'score': round(score, 1), 'severity': 'high'})
        elif score >= 2:
            factors.append({'factor': label, 'score': round(score, 1), 'severity': 'medium'})

    factors.sort(key=lambda x: -x['score'])
    return factors
