"""
習慣モデルとログモデル
"""
import uuid
from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator


class Habit(models.Model):
    """習慣モデル"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='habits'
    )
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)
    target_frequency = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(7)],
        default=7,
        help_text='週の目標回数（1〜7）'
    )
    category = models.CharField(max_length=50, blank=True, null=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'habits'
        verbose_name = '習慣'
        verbose_name_plural = '習慣'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'is_active']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.name}"


class HabitLog(models.Model):
    """習慣ログモデル"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    habit = models.ForeignKey(
        Habit,
        on_delete=models.CASCADE,
        related_name='logs'
    )
    date = models.DateField()
    is_completed = models.BooleanField(default=False)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'habit_logs'
        verbose_name = '習慣ログ'
        verbose_name_plural = '習慣ログ'
        ordering = ['-date']
        unique_together = [['habit', 'date']]
        indexes = [
            models.Index(fields=['habit', '-date']),
            models.Index(fields=['date']),
        ]
    
    def __str__(self):
        return f"{self.habit.name} - {self.date}"
