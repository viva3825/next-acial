"""
レコメンドモデル
"""
import uuid
from django.db import models
from django.conf import settings


class Recommendation(models.Model):
    """レコメンド履歴モデル"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='recommendations'
    )
    recommended_habit = models.ForeignKey(
        'habits.Habit',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='recommendations'
    )
    recommendation_type = models.CharField(
        max_length=50,
        default='next_action',
        help_text='レコメンド種類'
    )
    score = models.FloatField(null=True, blank=True, help_text='推論スコア（0.0〜1.0）')
    metadata = models.JSONField(null=True, blank=True, help_text='AI推論の詳細情報')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'recommendations'
        verbose_name = 'レコメンド'
        verbose_name_plural = 'レコメンド'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', '-created_at']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.recommended_habit.name if self.recommended_habit else 'N/A'}"
