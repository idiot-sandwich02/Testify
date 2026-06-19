from django.contrib import admin

from .models import TestCase


@admin.register(TestCase)
class TestCaseAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'owner', 'test_type', 'framework', 'created_at')
    list_filter = ('test_type', 'framework', 'created_at')
    search_fields = ('title', 'owner__username', 'requirement_text')
