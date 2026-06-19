from rest_framework import viewsets

from .models import TestCase
from .serializers import TestCaseSerializer


class TestCaseViewSet(viewsets.ModelViewSet):
    serializer_class = TestCaseSerializer

    def get_queryset(self):
        queryset = TestCase.objects.filter(owner=self.request.user)
        test_type = self.request.query_params.get('test_type')
        framework = self.request.query_params.get('framework')
        search = self.request.query_params.get('search')

        if test_type:
            queryset = queryset.filter(test_type=test_type)
        if framework:
            queryset = queryset.filter(framework=framework)
        if search:
            queryset = queryset.filter(title__icontains=search)
        return queryset

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)
