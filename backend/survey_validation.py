import sys

from survey_processing import (
    FREQUENCY_RISK,
    SLEEP_RISK,
    CONSISTENCY_RISK,
    RESTED_RISK,
    RELAX_RISK,
    EXERCISE_RISK,
    SOCIAL_RISK,
    SCREEN_RISK,
    SOCIAL_MEDIA_RISK,
)

# The exact select options users can pick in the frontend survey
# (`frontend/src/config/survey.js`). Keep these in sync with that file.
SURVEY_OPTIONS = {
    'sleep_hours': ['Less than 4 hrs', '4-5 hrs', '6-7 hrs', '7-8 hrs', 'More than 8 hrs'],
    'sleep_schedule_consistency': [
        'Very consistent', 'Mostly consistent', 'Somewhat inconsistent', 'Very inconsistent',
    ],
    'sleep_disturbance_frequency': ['Never', 'Rarely', 'Sometimes', 'Often', 'Almost always'],
    'rested_after_waking': ['Almost always', 'Often', 'Sometimes', 'Rarely', 'Never'],
    'deadline_pressure_frequency': [
        'Rarely', 'Once a month', 'Weekly', 'Several times a week', 'Daily',
    ],
    'overtime_frequency': ['Never', 'Rarely', 'Sometimes', 'Often', 'Almost always'],
    'overwhelmed_frequency': ['Never', 'Rarely', 'Sometimes', 'Often', 'Almost always'],
    'relax_ability': [
        'Very easily', 'Easily', 'With some difficulty', 'With much difficulty', 'Unable to relax',
    ],
    'exercise_days': ['Every day', '5-6 days', '3-4 days', '1-2 days', '0 days'],
    'social_interaction': ['Very high', 'High', 'Moderate', 'Low', 'Very low'],
    'screen_time': ['Less than 1 hr', '1-2 hrs', '3-4 hrs', '5-6 hrs', 'More than 6 hrs'],
    'social_media_frequency': [
        'Rarely / never', 'Once or twice', '3-5 times', 'Frequently throughout day', 'Constantly',
    ],
    'physical_stress_symptoms': ['Never', 'Rarely', 'Sometimes', 'Often', 'Almost daily'],
}

# Which risk table is used to score each survey field name.
FIELD_TO_RISK_TABLE = {
    'sleep_hours': SLEEP_RISK,
    'sleep_schedule_consistency': CONSISTENCY_RISK,
    'sleep_disturbance_frequency': FREQUENCY_RISK,
    'rested_after_waking': RESTED_RISK,
    'deadline_pressure_frequency': FREQUENCY_RISK,
    'overtime_frequency': FREQUENCY_RISK,
    'overwhelmed_frequency': FREQUENCY_RISK,
    'relax_ability': RELAX_RISK,
    'exercise_days': EXERCISE_RISK,
    'social_interaction': SOCIAL_RISK,
    'screen_time': SCREEN_RISK,
    'social_media_frequency': SOCIAL_MEDIA_RISK,
    'physical_stress_symptoms': FREQUENCY_RISK,
}


def validate_survey_option_coverage() -> list:
    """Return a list of human-readable inconsistency messages.

    Each message describes a survey option that maps to a risk table but is
    missing from that table (and would therefore silently default to 2).
    An empty list means everything is consistent.
    """
    problems = []

    for field, options in SURVEY_OPTIONS.items():
        table = FIELD_TO_RISK_TABLE.get(field)
        if table is None:
            # Numeric/home-grown fields (e.g. workload_manageability) do not
            # use a text option table - skip them.
            continue

        missing = [opt for opt in options if opt not in table]
        if missing:
            problems.append(
                f"Field '{field}' has options not covered by its risk table: {missing}"
            )

    return problems


def main():
    problems = validate_survey_option_coverage()
    if problems:
        print("Survey option -> risk-table coverage FAILED:")
        for p in problems:
            print(f"  - {p}")
        print("\nFix the mismatch: either update the risk table in "
              "survey_processing.py or align the survey option.")
        return 1

    print("OK: every survey option is covered by its risk table.")
    return 0


if __name__ == '__main__':
    sys.exit(main())
