import csv
from io import StringIO


def build_test_case_csv(test_case):
    output = StringIO()
    writer = csv.writer(output)
    writer.writerow(['Title', 'Type', 'Framework', 'Precondition', 'Step Number', 'Action', 'Expected Result'])

    for index, step in enumerate(test_case.steps or [], start=1):
        writer.writerow([
            test_case.title,
            test_case.test_type,
            test_case.framework,
            test_case.preconditions,
            step.get('step_number', index),
            step.get('action', ''),
            step.get('expected_result', ''),
        ])

    return output.getvalue()
