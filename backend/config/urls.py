"""
URL configuration for habit tracker project.
"""
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/v1/auth/', include('apps.accounts.urls')),
    path('api/v1/', include('apps.habits.urls')),
    path('api/v1/', include('apps.recommendations.urls')),
]
