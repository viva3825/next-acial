from django.contrib import admin
from .models import Recommendation


@admin.register(Recommendation)
class RecommendationAdmin(admin.ModelAdmin):
    list_display = ['user', 'recommended_habit', 'score', 'recommendation_type', 'created_at']
    list_filter = ['recommendation_type', 'created_at']
    search_fields = ['user__email', 'recommended_habit__name']
    ordering = ['-created_at']
    
    fieldsets = (
        (None, {'fields': ('user', 'recommended_habit')}),
        ('推論情報', {'fields': ('recommendation_type', 'score', 'metadata')}),
        ('日時', {'fields': ('created_at',)}),
    )
    
    readonly_fields = ['created_at']
