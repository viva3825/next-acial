"""
認証関連のURL設定
"""
from django.urls import path
from . import views

urlpatterns = [
    path('register', views.register, name='register'),
    path('login', views.login, name='login'),
    path('logout', views.logout, name='logout'),
    path('me', views.me, name='me'),
    path('refresh', views.refresh_token, name='refresh'),
]
