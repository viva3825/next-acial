"""
習慣関連のビジネスロジック
"""
from datetime import datetime, timedelta
from django.db.models import Count, Q
from .models import Habit, HabitLog


class HabitService:
    """習慣サービス"""
    
    def get_habit_stats(self, habit):
        """習慣の統計情報を取得"""
        logs = HabitLog.objects.filter(habit=habit)
        total_logs = logs.count()
        completed_logs = logs.filter(is_completed=True).count()
        completion_rate = completed_logs / total_logs if total_logs > 0 else 0
        
        # 現在のストリークを計算
        current_streak = self._calculate_current_streak(habit)
        
        return {
            'total_logs': total_logs,
            'completed_logs': completed_logs,
            'completion_rate': round(completion_rate, 2),
            'current_streak': current_streak
        }
    
    def _calculate_current_streak(self, habit):
        """現在の連続達成日数を計算"""
        today = datetime.now().date()
        streak = 0
        
        # 今日から過去に向かってチェック
        current_date = today
        while True:
            log = HabitLog.objects.filter(
                habit=habit,
                date=current_date,
                is_completed=True
            ).first()
            
            if log:
                streak += 1
                current_date -= timedelta(days=1)
            else:
                break
            
            # 無限ループ防止（最大100日）
            if streak >= 100:
                break
        
        return streak
    
    def get_user_overview_stats(self, user):
        """ユーザーの概要統計を取得"""
        habits = Habit.objects.filter(user=user)
        total_habits = habits.count()
        active_habits = habits.filter(is_active=True).count()
        
        all_logs = HabitLog.objects.filter(habit__user=user)
        total_logs = all_logs.count()
        completed_logs = all_logs.filter(is_completed=True).count()
        overall_completion_rate = completed_logs / total_logs if total_logs > 0 else 0
        
        # 今日の達成状況
        today = datetime.now().date()
        today_logs = HabitLog.objects.filter(habit__user=user, date=today)
        today_total = today_logs.count()
        today_completed = today_logs.filter(is_completed=True).count()
        
        # 最長ストリーク
        current_longest_streak = 0
        for habit in habits:
            streak = self._calculate_current_streak(habit)
            if streak > current_longest_streak:
                current_longest_streak = streak
        
        return {
            'total_habits': total_habits,
            'active_habits': active_habits,
            'total_logs': total_logs,
            'completed_logs': completed_logs,
            'overall_completion_rate': round(overall_completion_rate, 2),
            'current_longest_streak': current_longest_streak,
            'today_total': today_total,
            'today_completed': today_completed
        }
