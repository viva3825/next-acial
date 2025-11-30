"""
ユーザー関連のシリアライザ
"""
from rest_framework import serializers
from django.contrib.auth import get_user_model

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """ユーザー情報シリアライザ"""
    
    class Meta:
        model = User
        fields = ['id', 'email', 'username', 'created_at']
        read_only_fields = ['id', 'created_at']


class UserRegistrationSerializer(serializers.ModelSerializer):
    """ユーザー登録シリアライザ"""
    password = serializers.CharField(write_only=True, min_length=8)
    
    class Meta:
        model = User
        fields = ['email', 'username', 'password']
    
    def validate_email(self, value):
        """メールアドレスの検証"""
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError('このメールアドレスは既に使用されています')
        return value.lower()
    
    def validate_username(self, value):
        """ユーザー名の検証"""
        if len(value) < 3:
            raise serializers.ValidationError('ユーザー名は3文字以上必要です')
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError('このユーザー名は既に使用されています')
        return value
    
    def create(self, validated_data):
        """ユーザー作成"""
        user = User.objects.create_user(
            email=validated_data['email'],
            username=validated_data['username'],
            password=validated_data['password']
        )
        return user


class LoginSerializer(serializers.Serializer):
    """ログインシリアライザ"""
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
