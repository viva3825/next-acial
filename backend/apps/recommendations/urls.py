"""
レコメンド関連のURL設定
"""
from django.urls import path
from . import views

urlpatterns = [
    path('recommendations/', views.get_recommendations, name='get-recommendations'),
    path('recommendations/history/', views.recommendation_history, name='recommendation-history'),
]
