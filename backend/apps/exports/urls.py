from django.urls import path

from .views import ExportCsvView, ExportPdfView

urlpatterns = [
    path('testcases/<int:pk>/pdf/', ExportPdfView.as_view(), name='export-pdf'),
    path('testcases/<int:pk>/csv/', ExportCsvView.as_view(), name='export-csv'),
]
