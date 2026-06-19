from django.contrib.auth.models import User
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken


def build_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']


class RegisterSerializer(serializers.ModelSerializer):
    access = serializers.CharField(read_only=True)
    refresh = serializers.CharField(read_only=True)
    password = serializers.CharField(write_only=True, min_length=8, trim_whitespace=False)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'access', 'refresh']
        extra_kwargs = {
            'email': {'required': False, 'allow_blank': True},
        }

    def validate_username(self, value):
        username = value.strip()
        if not username:
            raise serializers.ValidationError('Username is required.')
        if User.objects.filter(username__iexact=username).exists():
            raise serializers.ValidationError('This username already exists. Please choose another username.')
        return username

    def validate_password(self, value):
        if len(value) < 8:
            raise serializers.ValidationError('Password must contain at least 8 characters.')
        return value

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password'],
        )

    def to_representation(self, instance):
        data = UserSerializer(instance).data
        data.update(build_tokens_for_user(instance))
        return data


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        username = attrs.get('username', '').strip()
        password = attrs.get('password', '')

        if not username or not password:
            raise serializers.ValidationError({'detail': 'Username and password are required.'})

        try:
            user = User.objects.get(username__iexact=username)
        except User.DoesNotExist as exc:
            raise serializers.ValidationError({'detail': 'Invalid username or password.'}) from exc

        if not user.check_password(password):
            raise serializers.ValidationError({'detail': 'Invalid username or password.'})
        if not user.is_active:
            raise serializers.ValidationError({'detail': 'This account is inactive.'})

        tokens = build_tokens_for_user(user)
        return {
            'user': UserSerializer(user).data,
            'access': tokens['access'],
            'refresh': tokens['refresh'],
        }
