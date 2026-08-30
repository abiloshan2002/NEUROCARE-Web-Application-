import json
import re


# The survey answers we care about for the LLM prompt/template.
EXPECTED_TEXT_FIELDS = [
    'age_group', 'gender', 'role',
    'sleep_hours', 'sleep_schedule_consistency', 'sleep_disturbance_frequency',
    'rested_after_waking', 'deadline_pressure_frequency', 'overtime_frequency',
    'overwhelmed_frequency', 'relax_ability', 'exercise_days',
    'social_interaction', 'screen_time', 'social_media_frequency',
    'physical_stress_symptoms', 'stress_level_raw', 'stress_relief_practices',
]

MAX_FIELD_LENGTH = 200
MAX_TOTAL_FIELDS = 60


def validate_survey_input(survey_data) -> dict:
    """Return a dict of problems found in the survey input.

    Args:
        survey_data: the deserialized JSON body of the request.

    Returns:
        A dict like ``{'ok': bool, 'errors': [str, ...]}``.
    """
    errors = []

    if not isinstance(survey_data, dict):
        return {'ok': False, 'errors': ['Survey payload must be a JSON object.']}

    if len(survey_data) > MAX_TOTAL_FIELDS:
        errors.append(f'Survey payload has too many fields ({len(survey_data)} > {MAX_TOTAL_FIELDS}).')

    for field in EXPECTED_TEXT_FIELDS:
        value = survey_data.get(field)
        if value is None:
            continue  # models default missing answers; not fatal for the LLM.
        if isinstance(value, list):
            if any(not isinstance(item, str) for item in value):
                errors.append(f'Field "{field}" must contain only text items.')
        elif not isinstance(value, str):
            errors.append(f'Field "{field}" must be text.')
        elif len(value) > MAX_FIELD_LENGTH:
            errors.append(f'Field "{field}" is too long ({len(value)} chars).')

    return {'ok': len(errors) == 0, 'errors': errors}


# --------------------------------------------------------------------------
# Output validation
# --------------------------------------------------------------------------
def _is_non_empty_str(value):
    return isinstance(value, str) and value.strip() != ''


def _validate_strategy_list(value):
    """A list of dicts each with non-empty 'category' and 'text'."""
    if not isinstance(value, list) or not value:
        return False
    for item in value:
        if not isinstance(item, dict):
            return False
        if not _is_non_empty_str(item.get('text')):
            return False
        if item.get('category') is not None and not _is_non_empty_str(item.get('category')):
            return False
    return True


def _validate_action_plan(value):
    if not isinstance(value, list) or not value:
        return False
    for item in value:
        if not isinstance(item, dict):
            return False
        if not _is_non_empty_str(item.get('action')):
            return False
    return True


def validate_llm_output(parsed) -> dict:
    """Validate the parsed JSON returned by the LLM.

    Args:
        parsed: the value produced by ``json.loads`` on the model output.

    Returns:
        A dict like ``{'ok': bool, 'errors': [str, ...]}``. The `errors` list
        is prefilled with names, such as ``'missing'`` or ``'invalid'``, for
        each field that did not pass so the caller can report why.
    """
    errors = []

    if not isinstance(parsed, dict):
        return {'ok': False, 'errors': ['LLM output is not a JSON object.']}

    if not _is_non_empty_str(parsed.get('interpretation')):
        errors.append('interpretation: missing or empty')

    if not _validate_strategy_list(parsed.get('coping_strategies')):
        errors.append('coping_strategies: missing, empty, or malformed')

    if not _validate_action_plan(parsed.get('action_plan')):
        errors.append('action_plan: missing, empty, or malformed')

    support = parsed.get('support_notice')
    if not isinstance(support, dict):
        errors.append('support_notice: missing or not an object')
    else:
        show = support.get('show')
        if not isinstance(show, bool):
            errors.append('support_notice.show: must be a boolean')

    return {'ok': len(errors) == 0, 'errors': errors}


def extract_json(text: str):
    """Try to extract and parse a JSON object from raw LLM text.

    Some models wrap the JSON in markdown code fences or add prose around it.
    This strips common wrappers before attempting ``json.loads``. On any
    failure it raises the underlying exception so callers can fall back.
    """
    text = text.strip()

    # Strip a leading ```json / ``` fence and any trailing ```.
    if text.startswith('```'):
        text = re.sub(r'^```[a-zA-Z]*\n?', '', text)
    if text.endswith('```'):
        text = text.rstrip('`').rstrip()

    # If prose remains, try to find the outermost {...} block.
    start = text.find('{')
    end = text.rfind('}')
    if start != -1 and end != -1 and end > start:
        text = text[start:end + 1]

    return json.loads(text)
