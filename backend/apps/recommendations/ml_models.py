"""
AI推論エンジン
"""
from datetime import datetime, timedelta
from django.db.models import Count, Q
from apps.habits.models import Habit, HabitLog
from apps.core.exceptions import InsufficientDataError


class HabitRecommender:
    """習慣レコメンドエンジン"""
    
    MINIMUM_LOGS_REQUIRED = 10
    
    def __init__(self, user):
        self.user = user
    
    def get_recommendations(self, top_n=3):
        """レコメンドを生成"""
        # データ数チェック
        total_logs = HabitLog.objects.filter(habit__user=self.user).count()
        if total_logs < self.MINIMUM_LOGS_REQUIRED:
            raise InsufficientDataError(
                detail=f'レコメンドを生成するには、もう少しログを記録してください（現在: {total_logs}件、必要: {self.MINIMUM_LOGS_REQUIRED}件）'
            )
        
        # アクティブな習慣のみ対象
        habits = Habit.objects.filter(user=self.user, is_active=True)
        
        recommendations = []
        for habit in habits:
            score, reason, metadata = self._calculate_score(habit)
            recommendations.append({
                'habit': habit,
                'score': score,
                'reason': reason,
                'metadata': metadata
            })
        
        # スコアでソート
        recommendations.sort(key=lambda x: x['score'], reverse=True)
        
        return recommendations[:top_n]
    
    def _calculate_score(self, habit):
        """習慣のスコアを計算（ルールベース）"""
        logs = HabitLog.objects.filter(habit=habit)
        total_logs = logs.count()
        
        if total_logs == 0:
            return 0.5, '新しい習慣です', {}
        
        completed_logs = logs.filter(is_completed=True).count()
        completion_rate = completed_logs / total_logs
        
        # 最後にログを記録した日
        latest_log = logs.order_by('-date').first()
        days_since_last_log = (datetime.now().date() - latest_log.date).days
        
        # スコア計算のロジック
        score = 0.0
        reason = ''
        
        # 達成率が高い習慣は継続を推奨
        if completion_rate >= 0.8:
            score += 0.4
            reason = '高い達成率を継続中です'
        elif completion_rate >= 0.5:
            score += 0.2
        
        # 最近記録していない習慣を優先
        if days_since_last_log >= 5:
            score += 0.6
            reason = f'最近記録していません（最終記録: {days_since_last_log}日前）'
        elif days_since_last_log >= 2:
            score += 0.3
            reason = f'そろそろ記録しましょう（最終記録: {days_since_last_log}日前）'
        else:
            score += 0.1
        
        # スコアを0.0〜1.0の範囲に正規化
        score = min(max(score, 0.0), 1.0)
        
        metadata = {
            'algorithm': 'rule_based_v1',
            'completion_rate': round(completion_rate, 2),
            'days_since_last_log': days_since_last_log,
            'last_logged_date': str(latest_log.date) if latest_log else None
        }
        
        return score, reason, metadata
