from django.conf import settings
from django.db import models


class TestCase(models.Model):
    class TestType(models.TextChoices):
        DV = 'DV', 'Defect Validation'
        NFT = 'NFT', 'New Feature Testing'
        REGRESSION = 'Regression', 'Regression'

    class Framework(models.TextChoices):
        SMOKE = 'Smoke', 'Smoke'
        MAT = 'MAT', 'MAT'
        AT = 'AT', 'AT'

    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='test_cases')
    title = models.CharField(max_length=255)
    requirement_text = models.TextField(blank=True)
    test_type = models.CharField(max_length=20, choices=TestType.choices)
    framework = models.CharField(max_length=20, choices=Framework.choices)
    preconditions = models.TextField(blank=True)
    steps = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title
