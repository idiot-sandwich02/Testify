from io import BytesIO

from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from reportlab.lib import colors


def build_test_case_pdf(test_case):
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    styles = getSampleStyleSheet()
    story = []

    story.append(Paragraph(test_case.title, styles['Title']))
    story.append(Spacer(1, 12))
    story.append(Paragraph(f'<b>Type:</b> {test_case.test_type}', styles['Normal']))
    story.append(Paragraph(f'<b>Framework:</b> {test_case.framework}', styles['Normal']))
    story.append(Spacer(1, 12))
    story.append(Paragraph('<b>Preconditions</b>', styles['Heading2']))
    story.append(Paragraph(test_case.preconditions or '-', styles['Normal']))
    story.append(Spacer(1, 12))

    table_data = [['#', 'Action', 'Expected Result']]
    for index, step in enumerate(test_case.steps or [], start=1):
        table_data.append([
            str(step.get('step_number', index)),
            Paragraph(step.get('action', ''), styles['BodyText']),
            Paragraph(step.get('expected_result', ''), styles['BodyText']),
        ])

    table = Table(table_data, colWidths=[30, 230, 230])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.lightgrey),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('PADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(table)

    doc.build(story)
    buffer.seek(0)
    return buffer
