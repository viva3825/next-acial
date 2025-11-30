from django.contrib import admin
from .models import Habit, HabitLog


@admin.register(Habit)
class HabitAdmin(admin.ModelAdmin):
    list_display = ['name', 'user', 'target_frequency', 'category', 'is_active', 'created_at']
    list_filter = ['is_active', 'category', 'created_at']
    search_fields = ['name', 'user__email', 'user__username']
    ordering = ['-created_at']
    
    fieldsets = (
        (None, {'fields': ('user', 'name', 'description')}),
        ('設定', {'fields': ('target_frequency', 'category', 'is_active')}),
        ('日時', {'fields': ('created_at', 'updated_at')}),
    )
    
    readonly_fields = ['created_at', 'updated_at']


@admin.register(HabitLog)
class HabitLogAdmin(admin.ModelAdmin):
    list_display = ['habit', 'date', 'is_completed', 'created_at']
    list_filter = ['is_completed', 'date', 'created_at']
    search_fields = ['habit__name', 'habit__user__email']
    ordering = ['-date']
    
    fieldsets = (
        (None, {'fields': ('habit', 'date')}),
        ('記録', {'fields': ('is_completed', 'notes')}),
        ('日時', {'fields': ('created_at', 'updated_at')}),
    )
    
    readonly_fields = ['created_at', 'updated_at']
