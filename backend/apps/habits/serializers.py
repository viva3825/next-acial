"""
習慣関連のシリアライザ
"""
from rest_framework import serializers
from .models import Habit, HabitLog


class HabitSerializer(serializers.ModelSerializer):
    """習慣シリアライザ"""
    
    class Meta:
        model = Habit
        fields = [
            'id', 'name', 'description', 'target_frequency',
            'category', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def validate_name(self, value):
        """習慣名の検証"""
        if len(value) < 3:
            raise serializers.ValidationError('習慣名は3文字以上必要です')
        return value
    
    def validate_target_frequency(self, value):
        """目標頻度の検証"""
        if not (1 <= value <= 7):
            raise serializers.ValidationError('目標頻度は1〜7の範囲で設定してください')
        return value


class HabitLogSerializer(serializers.ModelSerializer):
    """習慣ログシリアライザ"""
    habit_name = serializers.CharField(source='habit.name', read_only=True)
    
    class Meta:
        model = HabitLog
        fields = [
            'id', 'habit', 'habit_name', 'date',
            'is_completed', 'notes', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def validate(self, data):
        """重複チェック"""
        habit = data.get('habit')
        date = data.get('date')
        
        # 新規作成時のみチェック（更新時は除外）
        if not self.instance:
            if HabitLog.objects.filter(habit=habit, date=date).exists():
                from apps.core.exceptions import DuplicateLogError
                raise DuplicateLogError()
        
        return data


class HabitDetailSerializer(HabitSerializer):
    """習慣詳細シリアライザ（統計情報を含む）"""
    stats = serializers.SerializerMethodField()
    
    class Meta(HabitSerializer.Meta):
        fields = HabitSerializer.Meta.fields + ['stats']
    
    def get_stats(self, obj):
        """統計情報を取得"""
        from .services import HabitService
        service = HabitService()
        return service.get_habit_stats(obj)
