import json
import re
from typing import Any, Dict, List, Optional
from urllib import request as urllib_request
from urllib import error as urllib_error
from urllib.parse import quote

from django.conf import settings
from openai import OpenAI

from .prompts import build_test_case_prompt


class AIProviderError(Exception):
    pass


def _clean_line(line: str) -> str:
    return re.sub(r'\s+', ' ', line).strip(' -•\t')


def _candidate_titles(requirement_text: str, scenario_count: int, title: str) -> List[str]:
    lines = [_clean_line(line) for line in requirement_text.splitlines() if _clean_line(line)]
    titles: List[str] = []

    for line in lines:
        if re.search(r'^(scenario|scen|ac|acceptance criteria|test case)\s*\d*[:\-.]', line, re.IGNORECASE):
            titles.append(line[:120])
        elif re.search(r'\bverify\b|\bvalidate\b|\bcheck\b|\bshould\b|\bmust\b', line, re.IGNORECASE) and len(line) > 18:
            titles.append(line[:120])
        if len(titles) >= scenario_count:
            break

    if not titles:
        base = title.strip() or 'Generated test case'
        titles = [f'{base} - scenario {index}' for index in range(1, scenario_count + 1)]

    while len(titles) < scenario_count:
        titles.append(f'{title.strip() or "Generated test case"} - scenario {len(titles) + 1}')

    return titles[:scenario_count]


def _fallback_test_cases(requirement_text: str, test_type: str, framework: str, title: str = '', scenario_count: int = 3) -> Dict[str, Any]:
    scenario_count = max(1, min(int(scenario_count or 3), 20))
    titles = _candidate_titles(requirement_text, scenario_count, title)
    test_cases = []

    for index, scenario_title in enumerate(titles, start=1):
        clean_title = scenario_title
        if not clean_title.lower().startswith('scenario'):
            clean_title = f'Scenario {index}: {clean_title}'

        steps = [
            {
                'step_number': 1,
                'action': 'Log in to the application with valid credentials and prepare the required test data from the acceptance criteria.',
                'expected_result': 'The user is logged in successfully and the necessary test data is available.',
            },
            {
                'step_number': 2,
                'action': f'Navigate to the feature area related to: {scenario_title}.',
                'expected_result': 'The correct page or module is opened and the required UI elements are visible.',
            },
            {
                'step_number': 3,
                'action': 'Perform the main action described by this scenario using valid input.',
                'expected_result': 'The system processes the action according to the acceptance criteria.',
            },
            {
                'step_number': 4,
                'action': 'Review displayed data, messages, and saved values after the action is completed.',
                'expected_result': 'The displayed result matches the expected behavior described in the requirement.',
            },
        ]

        if framework == 'AT':
            steps.append({
                'step_number': len(steps) + 1,
                'action': 'Repeat the scenario with missing, invalid, or boundary input where applicable.',
                'expected_result': 'The system displays clear validation feedback and does not save incorrect data.',
            })

        if test_type == 'DV':
            steps.append({
                'step_number': len(steps) + 1,
                'action': 'Repeat the exact behavior where the defect was previously observed.',
                'expected_result': 'The previous defect is no longer reproduced and the fixed behavior remains stable.',
            })

        test_cases.append({
            'title': clean_title,
            'test_type': test_type,
            'framework': framework,
            'preconditions': 'User has access to the application, required permissions are available, and test data from the acceptance criteria is prepared.',
            'steps': steps,
        })

    return {'test_cases': test_cases, 'source': 'fallback-generator'}


def _extract_json(text: str) -> Dict[str, Any]:
    text = text.strip()
    if text.startswith('```'):
        text = re.sub(r'^```(?:json)?', '', text).strip()
        text = re.sub(r'```$', '', text).strip()

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        match = re.search(r'\{.*\}', text, re.DOTALL)
        if not match:
            raise
        return json.loads(match.group(0))


def _normalize_result(data: Dict[str, Any], requirement_text: str, test_type: str, framework: str, title: str, scenario_count: int, source: str) -> Dict[str, Any]:
    if 'test_cases' not in data:
        data = {'test_cases': [data]}

    normalized = []
    for index, item in enumerate(data.get('test_cases') or [], start=1):
        steps = item.get('steps') if isinstance(item.get('steps'), list) else []
        normalized_steps = []
        for step_index, step in enumerate(steps, start=1):
            if isinstance(step, dict):
                normalized_steps.append({
                    'step_number': step_index,
                    'action': str(step.get('action', '')).strip(),
                    'expected_result': str(step.get('expected_result', '')).strip(),
                })
        normalized.append({
            'title': str(item.get('title') or f'Scenario {index}: {title or "Generated test case"}').strip(),
            'requirement_text': requirement_text,
            'test_type': item.get('test_type') or test_type,
            'framework': item.get('framework') or framework,
            'preconditions': str(item.get('preconditions', '')).strip(),
            'steps': normalized_steps,
        })

    if not normalized:
        return _fallback_test_cases(requirement_text, test_type, framework, title, scenario_count)

    return {'test_cases': normalized[: max(1, min(scenario_count, 20))], 'source': source}


def _generate_with_gemini(prompt: str) -> str:
    api_key = getattr(settings, 'GEMINI_API_KEY', '')
    model = getattr(settings, 'GEMINI_MODEL', 'gemini-2.5-flash')

    if not api_key:
        raise AIProviderError('GEMINI_API_KEY is missing.')

    url = f'https://generativelanguage.googleapis.com/v1beta/models/{quote(model)}:generateContent?key={api_key}'
    payload = {
        'contents': [
            {
                'role': 'user',
                'parts': [{'text': prompt}],
            }
        ],
        'generationConfig': {
            'temperature': 0.2,
            'responseMimeType': 'application/json',
        },
    }
    body = json.dumps(payload).encode('utf-8')
    req = urllib_request.Request(
        url,
        data=body,
        headers={'Content-Type': 'application/json'},
        method='POST',
    )

    try:
        with urllib_request.urlopen(req, timeout=60) as response:
            response_body = response.read().decode('utf-8')
    except urllib_error.HTTPError as exc:
        error_body = exc.read().decode('utf-8', errors='ignore')
        raise AIProviderError(f'Gemini API returned HTTP {exc.code}: {error_body}') from exc
    except urllib_error.URLError as exc:
        raise AIProviderError(f'Could not connect to Gemini API: {exc}') from exc

    data = json.loads(response_body)
    candidates = data.get('candidates') or []
    if not candidates:
        raise AIProviderError(f'Gemini returned no candidates: {response_body}')

    parts = candidates[0].get('content', {}).get('parts', [])
    output_text = ''.join(str(part.get('text', '')) for part in parts if isinstance(part, dict)).strip()
    if not output_text:
        raise AIProviderError(f'Gemini returned an empty response: {response_body}')
    return output_text


def _generate_with_openai(prompt: str) -> str:
    if not settings.OPENAI_API_KEY:
        raise AIProviderError('OPENAI_API_KEY is missing.')

    client = OpenAI(api_key=settings.OPENAI_API_KEY)

    if hasattr(client, 'responses'):
        response = client.responses.create(
            model=settings.OPENAI_MODEL,
            input=prompt,
            temperature=0.2,
        )
        return response.output_text

    response = client.chat.completions.create(
        model=settings.OPENAI_MODEL,
        messages=[{'role': 'user', 'content': prompt}],
        temperature=0.2,
    )
    return response.choices[0].message.content or ''


def _select_provider() -> Optional[str]:
    configured_provider = getattr(settings, 'AI_PROVIDER', '').strip().lower()
    if configured_provider in {'gemini', 'openai'}:
        return configured_provider
    if getattr(settings, 'GEMINI_API_KEY', ''):
        return 'gemini'
    if getattr(settings, 'OPENAI_API_KEY', ''):
        return 'openai'
    return None


def generate_test_cases(requirement_text: str, test_type: str, framework: str, title: str = '', scenario_count: int = 3) -> Dict[str, Any]:
    scenario_count = max(1, min(int(scenario_count or 3), 20))
    prompt = build_test_case_prompt(requirement_text, test_type, framework, title, scenario_count)
    provider = _select_provider()

    if not provider:
        return _fallback_test_cases(requirement_text, test_type, framework, title, scenario_count)

    try:
        if provider == 'gemini':
            output_text = _generate_with_gemini(prompt)
        elif provider == 'openai':
            output_text = _generate_with_openai(prompt)
        else:
            raise AIProviderError(f'Unsupported AI provider: {provider}')

        data = _extract_json(output_text)
        return _normalize_result(data, requirement_text, test_type, framework, title, scenario_count, provider)
    except Exception as exc:
        result = _fallback_test_cases(requirement_text, test_type, framework, title, scenario_count)
        result['source'] = 'fallback-generator'
        result['warning'] = f'Scenarios were generated successfully using the backup generator'
        return result


# Backward-compatible name for older imports.
def generate_test_case(requirement_text: str, test_type: str, framework: str, title: str = '') -> Dict[str, Any]:
    result = generate_test_cases(requirement_text, test_type, framework, title, 1)
    return result['test_cases'][0]
