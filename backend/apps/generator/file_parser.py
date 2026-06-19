from docx import Document


class UnsupportedFileTypeError(Exception):
    pass


def extract_text_from_upload(uploaded_file):
    filename = uploaded_file.name.lower()

    if filename.endswith('.docx'):
        document = Document(uploaded_file)
        paragraphs = [p.text.strip() for p in document.paragraphs if p.text.strip()]
        return '\n'.join(paragraphs)

    if filename.endswith('.txt'):
        content = uploaded_file.read()
        return content.decode('utf-8', errors='ignore')

    raise UnsupportedFileTypeError('Only .docx and .txt files are supported in this simple version.')
