def normalize_steps(steps):
    """Small helper kept separate so the module can grow without bloating views."""
    normalized = []
    for index, step in enumerate(steps or [], start=1):
        normalized.append({
            'step_number': step.get('step_number', index),
            'action': step.get('action', ''),
            'expected_result': step.get('expected_result', ''),
        })
    return normalized
