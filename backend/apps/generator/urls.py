from django.urls import path

from .views import GenerateTestCaseView

urlpatterns = [
    path('generate/', GenerateTestCaseView.as_view(), name='generate-test-case'),
]
