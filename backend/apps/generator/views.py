from rest_framework import status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .ai_service import _fallback_test_cases, generate_test_cases
from .file_parser import UnsupportedFileTypeError, extract_text_from_upload


VALID_TYPES = {'DV', 'NFT', 'Regression'}
VALID_FRAMEWORKS = {'Smoke', 'MAT', 'AT'}


class GenerateTestCaseView(APIView):
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request):
        requirement_text = request.data.get('requirement_text', '').strip()
        title = request.data.get('title', '').strip()
        test_type = request.data.get('test_type', 'NFT')
        framework = request.data.get('framework', 'MAT')

        try:
            scenario_count = int(request.data.get('scenario_count', 3))
        except (TypeError, ValueError):
            scenario_count = 3
        scenario_count = max(1, min(scenario_count, 20))

        uploaded_files = []
        if hasattr(request.FILES, 'getlist'):
            uploaded_files.extend(request.FILES.getlist('files'))
            uploaded_files.extend(request.FILES.getlist('file'))

        if test_type not in VALID_TYPES:
            return Response({'detail': 'Invalid test type.'}, status=status.HTTP_400_BAD_REQUEST)
        if framework not in VALID_FRAMEWORKS:
            return Response({'detail': 'Invalid framework.'}, status=status.HTTP_400_BAD_REQUEST)

        extracted_parts = []
        for uploaded_file in uploaded_files:
            try:
                extracted_parts.append(extract_text_from_upload(uploaded_file))
            except UnsupportedFileTypeError as exc:
                return Response({'detail': str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        if extracted_parts:
            requirement_text = f"{requirement_text}\n\n" + '\n\n'.join(extracted_parts)
            requirement_text = requirement_text.strip()

        if not requirement_text:
            return Response({'detail': 'Requirement text or a DOCX/TXT file is required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            result = generate_test_cases(requirement_text, test_type, framework, title, scenario_count)
        except Exception as exc:
            result = _fallback_test_cases(requirement_text, test_type, framework, title, scenario_count)
            result['warning'] = f'Backend generation failed, so local fallback generation was used: {exc}'

        return Response(result, status=status.HTTP_200_OK)
