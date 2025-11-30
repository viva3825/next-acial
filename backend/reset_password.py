from django.contrib.auth import get_user_model

User = get_user_model()

# test@example.comのパスワードをリセット
try:
    user = User.objects.get(email="test@example.com")
    user.set_password("testpass123")
    user.save()
    print(f"✅ Password reset successful for {user.email}")
    print(f"Email: test@example.com")
    print(f"Password: testpass123")
except User.DoesNotExist:
    print("❌ User not found")
