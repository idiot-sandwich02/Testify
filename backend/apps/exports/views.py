from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework.views import APIView

from apps.testcases.models import TestCase

from .csv_export import build_test_case_csv
from .pdf_export import build_test_case_pdf


class ExportPdfView(APIView):
    def get(self, request, pk):
        test_case = get_object_or_404(TestCase, pk=pk, owner=request.user)
        buffer = build_test_case_pdf(test_case)
        response = HttpResponse(buffer, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="testcase-{test_case.id}.pdf"'
        return response


class ExportCsvView(APIView):
    def get(self, request, pk):
        test_case = get_object_or_404(TestCase, pk=pk, owner=request.user)
        csv_data = build_test_case_csv(test_case)
        response = HttpResponse(csv_data, content_type='text/csv')
        response['Content-Disposition'] = f'attachment; filename="testcase-{test_case.id}.csv"'
        return response
