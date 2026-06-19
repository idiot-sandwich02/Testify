def build_test_case_prompt(requirement_text: str, test_type: str, framework: str, title: str = '', scenario_count: int = 3) -> str:
    return f"""
You are a senior QA engineer. Generate manual QA test scenarios from the acceptance criteria below.

Project context:
- Application: Testify, an interactive test case generator.
- Test type selected by user: {test_type}
- Testing framework selected by user: {framework}
- Number of scenarios requested by user: {scenario_count}

Generation rules:
- Read the full acceptance criteria carefully and split it into meaningful scenarios.
- Generate exactly {scenario_count} scenarios unless the acceptance criteria clearly contains fewer independent scenarios.
- Every scenario must have a clear, specific title.
- Every scenario must include preconditions.
- Every scenario must include detailed manual steps and an expected result for each step.
- Do not create generic three-step output unless the requirement is extremely small.
- Smoke: include only the minimum critical happy-path checks.
- MAT: include positive/main acceptance testing checks.
- AT: include positive and negative acceptance testing checks.
- DV: focus on validating a fixed defect and preventing recurrence.
- NFT: focus on verifying a new feature according to requirements.
- Regression: focus on checking existing behavior is not broken.

Return ONLY valid JSON. Do not use markdown. Do not add explanations outside the JSON.
Use this exact JSON shape:
{{
  "test_cases": [
    {{
      "title": "Scenario 1: short specific title",
      "test_type": "{test_type}",
      "framework": "{framework}",
      "preconditions": "preconditions needed before starting the test",
      "steps": [
        {{
          "step_number": 1,
          "action": "tester action",
          "expected_result": "expected result for this step"
        }}
      ]
    }}
  ]
}}

Optional feature/module title from user: {title}

Acceptance criteria / requirement text:
{requirement_text}
""".strip()
