import json
import os
import requests
from dotenv import load_dotenv

from advice_validation import extract_json, validate_llm_output, validate_survey_input

load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))

GOOGLE_API_KEY = os.getenv('GOOGLE_API_KEY', '')

COPING_STRATEGIES = {
    'Poor sleep duration': [
        'Aim for 7-8 hours of sleep per night by setting a consistent bedtime alarm.',
        'Create a wind-down routine: dim lights and avoid screens 30 minutes before bed.',
        'Avoid caffeine after 2 PM to improve sleep quality.',
    ],
    'Inconsistent sleep schedule': [
        'Set a fixed wake-up and bedtime, even on weekends, to regulate your body clock.',
        'Use a gentle alarm or sunrise lamp to ease into your morning routine.',
    ],
    'Frequent sleep disturbances': [
        'Keep your bedroom cool, dark, and quiet for optimal sleep conditions.',
        'Try a brief relaxation exercise (deep breathing or body scan) if you wake at night.',
    ],
    'Not feeling rested': [
        'Experiment with sleep-tracking to identify patterns affecting your rest quality.',
        'Consider light exercise earlier in the day to promote deeper sleep.',
    ],
    'High deadline pressure': [
        'Break large tasks into smaller milestones with their own mini-deadlines.',
        'Use time-blocking to dedicate focused periods to high-priority work.',
        'Communicate early with supervisors if deadlines feel unrealistic.',
    ],
    'Unmanageable workload': [
        'Prioritise tasks using an Eisenhower matrix (urgent/important grid).',
        'Delegate or defer lower-priority items where possible.',
        'Consider discussing workload redistribution with your manager.',
    ],
    'Frequent overtime': [
        'Set a hard stop time at the end of your workday and protect it.',
        'Track where overtime hours go and identify patterns you can address.',
        'Practice saying "not right now" to non-urgent additional requests.',
    ],
    'Low mood': [
        'Schedule at least one enjoyable activity per day, no matter how small.',
        'Spend 15 minutes in natural light each morning to boost your mood.',
        'Reach out to a friend or colleague for a brief, positive conversation.',
    ],
    'Feeling overwhelmed': [
        'Write down everything on your mind, then pick just one thing to focus on now.',
        'Try the 2-minute rule: if something takes less than 2 minutes, do it now.',
        'Remind yourself that feeling overwhelmed is temporary and manageable.',
    ],
    'Difficulty relaxing': [
        'Practice progressive muscle relaxation for 5-10 minutes after work.',
        'Try guided meditation apps (Headspace, Calm) for structured wind-down time.',
        'Engage in a hobby that absorbs your attention completely.',
    ],
    'Emotional exhaustion': [
        'Schedule regular "recharge" breaks throughout your day, even 5 minutes counts.',
        'Set emotional boundaries: it is okay to not absorb others\' stress.',
        'Consider journaling to process and release accumulated emotions.',
    ],
    'Insufficient exercise': [
        'Start with 10-minute walks during lunch breaks and gradually increase.',
        'Find an exercise buddy to stay accountable and make it social.',
        'Try "exercise snacking" - short bursts of movement throughout the day.',
    ],
    'Low social interaction': [
        'Schedule regular check-ins with friends or colleagues, even brief ones.',
        'Join a club, group, or community activity that aligns with your interests.',
        'Consider volunteering, which combines social connection with purpose.',
    ],
    'Excessive screen time': [
        'Use screen-time tracking tools to become aware of your current habits.',
        'Set app timers or use "focus mode" during non-work hours.',
        'Replace one daily screen session with a non-digital activity.',
    ],
    'Excessive social media use': [
        'Turn off non-essential social media notifications.',
        'Designate specific times for social media rather than constant checking.',
        'Unfollow or mute accounts that trigger negative feelings.',
    ],
    'Low coping ability': [
        'Build a personal "coping toolkit" of strategies that work for you.',
        'Practice mindfulness meditation for 5-10 minutes daily to build resilience.',
        'Consider speaking with a counsellor to develop personalised coping skills.',
    ],
    'Physical stress symptoms': [
        'Incorporate regular stretching or yoga to release physical tension.',
        'Stay hydrated and maintain balanced meals to support physical wellbeing.',
        'Schedule a check-up with your GP if physical symptoms persist.',
    ],
}


def generate_recommendations(stress_level: str, health_risk: str, risk_factors: list) -> dict:
    """Build a complete rule-based recommendation package (offline)."""
    interpretation = _build_interpretation(stress_level, health_risk)
    strategies = _build_strategies(risk_factors)
    action_plan = _build_action_plan(risk_factors)
    support_note = _build_support_notice(health_risk)

    return {
        'interpretation': interpretation,
        'coping_strategies': strategies,
        'action_plan': action_plan,
        'support_notice': support_note,
        'source': 'rule-based',
    }


def _build_interpretation(stress_level: str, health_risk: str) -> str:
    stress_desc = {
        'Low': 'Your responses suggest you are managing stress well at this time.',
        'Moderate': 'Your responses indicate a moderate level of stress, which is common but worth monitoring.',
        'High': 'Your responses suggest elevated stress levels that may benefit from active management strategies.',
    }
    risk_desc = {
        'Healthy': 'Your overall health risk profile looks positive.',
        'At Risk': 'Some of your lifestyle and wellbeing indicators suggest areas where changes could improve your long-term health.',
    }
    return f"{stress_desc.get(stress_level, '')} {risk_desc.get(health_risk, '')}"


def _build_strategies(risk_factors: list) -> list:
    strategies = []
    seen = set()
    for factor in risk_factors[:5]:
        label = factor['factor']
        if label in seen:
            continue
        seen.add(label)
        for strategy in COPING_STRATEGIES.get(label, []):
            if strategy not in [s['text'] for s in strategies]:
                strategies.append({'category': label, 'text': strategy})
    if not strategies:
        strategies = [
            {'category': 'General wellbeing', 'text': 'Continue maintaining your current healthy habits.'},
            {'category': 'General wellbeing', 'text': 'Keep monitoring your stress levels with regular check-ins.'},
            {'category': 'General wellbeing', 'text': 'Stay connected with your support network.'},
        ]
    return strategies


def _build_action_plan(risk_factors: list) -> list:
    plan = []
    seen = set()
    priority_factors = [f for f in risk_factors if f['severity'] == 'high'][:3]
    if not priority_factors:
        priority_factors = risk_factors[:3]

    for i, factor in enumerate(priority_factors):
        label = factor['factor']
        if label in seen:
            continue
        seen.add(label)
        strategies = COPING_STRATEGIES.get(label, ['Review this area and consider small improvements.'])
        plan.append({
            'week': 'This week',
            'focus': label,
            'action': strategies[0],
        })
    if not plan:
        plan.append({
            'week': 'This week',
            'focus': 'General wellness',
            'action': 'Schedule a brief daily check-in with yourself to monitor how you feel.',
        })
    return plan


def _build_support_notice(health_risk: str) -> dict:
    """Show a supportive 'consider seeking help' note for at-risk users."""
    if health_risk == 'At Risk':
        return {
            'show': True,
            'title': 'Consider seeking support',
            'message': (
                'Based on your results, we recommend speaking with a healthcare professional '
                'or university counselling service. This tool is not a diagnostic instrument, '
                'and professional guidance can help you develop a personalised plan.'
            ),
            'urgent': False,
        }
    return {
        'show': False,
        'title': '',
        'message': '',
        'urgent': False,
    }


def generate_llm_recommendations_sync(
    stress_level: str,
    health_risk: str,
    risk_factors: list,
    survey_data: dict,
) -> dict:
    """Generate personalised recommendations using Gemini, falling back to the
    offline rule-based generator if that is not possible.

    Both the request input and the model's JSON output are validated. If any
    validation fails (bad input, missing API key, HTTP error, malformed JSON,
    or output that does not match the expected schema) we return the rule-based
    package with ``'source': 'rule-based'`` and log the reason.
    """
    fallback = generate_recommendations(stress_level, health_risk, risk_factors)

    # 1. Validate the survey input before sending anything to the LLM.
    input_check = validate_survey_input(survey_data)
    if not input_check['ok']:
        print(f"LLM skipped: invalid survey input - {'; '.join(input_check['errors'])}")
        return fallback

    if not GOOGLE_API_KEY:
        print("No GOOGLE_API_KEY found. Using rule-based recommendations.")
        return fallback

    prompt = _build_llm_prompt(stress_level, health_risk, risk_factors, survey_data)
    try:
        url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent'
        headers = {'x-goog-api-key': GOOGLE_API_KEY}
        payload = {
            'contents': [{'parts': [{'text': prompt}]}],
            'generationConfig': {
                'temperature': 0.7,
                'maxOutputTokens': 2048,
            }
        }
        print(f"Calling Gemini API...")
        resp = requests.post(url, json=payload, headers=headers, timeout=30)
        print(f"Gemini API response status: {resp.status_code}")

        if resp.status_code == 200:
            data = resp.json()
            text = data['candidates'][0]['content']['parts'][0]['text']
            parsed = extract_json(text)
        else:
            print(f"Gemini API error: {resp.status_code} - {resp.text[:200]}")
            return fallback

        # 2. Validate the structure/quality of the model's output.
        output_check = validate_llm_output(parsed)
        if not output_check['ok']:
            print(f"LLM output failed validation - {'; '.join(output_check['errors'])}")
            return fallback

        parsed['source'] = 'llm'
        return parsed
    except Exception as e:
        print(f"LLM call failed: {e}")
        return fallback


def _build_llm_prompt(stress_level, health_risk, risk_factors, survey_data):
    factor_summary = "\n".join(
        f"- {f['factor']} (severity: {f['severity']}, score: {f['score']})"
        for f in risk_factors[:7]
    )

    show_support = "true" if health_risk == "At Risk" else "false"
    if health_risk == "At Risk":
        support_title = "Consider seeking support"
        support_message = "Recommendation to seek professional guidance"
    else:
        support_title = ""
        support_message = ""

    return f"""You are a wellbeing advisor for NeuroCare, a mental wellness check-in tool.
Generate a JSON response with the following structure based on the user's assessment results.
IMPORTANT: This is NOT a diagnosis. Frame everything as supportive wellness guidance.

Assessment Results:
- Stress Level: {stress_level}
- Health Risk Classification: {health_risk}

Top Risk Factors:
{factor_summary}

Return ONLY valid JSON with this exact structure:
{{
  "interpretation": "A compassionate 2-3 sentence interpretation of the results",
  "coping_strategies": [
    {{"category": "area name", "text": "specific actionable strategy"}},
    ...
  ],
  "action_plan": [
    {{"week": "This week", "focus": "area", "action": "specific step"}},
    ...
  ],
  "support_notice": {{
    "show": {show_support},
    "title": "{support_title}",
    "message": "{support_message}",
    "urgent": false
  }}
}}

Include 5-6 coping strategies and 3 action plan items. Be specific and actionable.
Use empathetic, supportive language. Never use clinical diagnostic terminology."""
