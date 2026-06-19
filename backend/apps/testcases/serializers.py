from rest_framework import serializers

from .models import TestCase


class TestCaseSerializer(serializers.ModelSerializer):
    owner_username = serializers.CharField(source='owner.username', read_only=True)

    class Meta:
        model = TestCase
        fields = [
            'id',
            'owner_username',
            'title',
            'requirement_text',
            'test_type',
            'framework',
            'preconditions',
            'steps',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'owner_username', 'created_at', 'updated_at']

    def validate_steps(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError('Steps must be a list.')
        for index, step in enumerate(value, start=1):
            if not isinstance(step, dict):
                raise serializers.ValidationError(f'Step {index} must be an object.')
            if 'action' not in step or 'expected_result' not in step:
                raise serializers.ValidationError(f'Step {index} must contain action and expected_result.')
        return value
