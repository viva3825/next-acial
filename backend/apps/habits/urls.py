"""
習慣関連のURL設定
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'habits', views.HabitViewSet, basename='habit')
router.register(r'habit-logs', views.HabitLogViewSet, basename='habit-log')

urlpatterns = [
    path('', include(router.urls)),
    path('stats/overview/', views.overview_stats, name='overview-stats'),
    path('stats/habit/<uuid:habit_id>/', views.habit_stats, name='habit-stats'),
]
