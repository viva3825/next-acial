"""
テストデータ生成スクリプト（Django shell用）
"""
from django.contrib.auth import get_user_model
from apps.habits.models import Habit, HabitLog
from datetime import datetime, timedelta
import random

User = get_user_model()

# テストユーザーの作成
email = "test@example.com"
user, created = User.objects.get_or_create(
    email=email,
    defaults={'username': 'testuser'}
)

if created:
    user.set_password('testpass123')
    user.save()
    print(f"✓ テストユーザーを作成: {email}")
else:
    print(f"✓ テストユーザーが既存: {email}")

# 習慣の作成
habits_data = [
    {'name': '朝のジョギング', 'description': '毎朝30分', 'category': '運動', 'target_frequency': 5},
    {'name': '読書', 'description': '毎日30分の読書', 'category': '学習', 'target_frequency': 7},
    {'name': '瞑想', 'description': '10分間の瞑想', 'category': '健康', 'target_frequency': 7},
    {'name': '英語学習', 'description': 'オンライン英会話', 'category': '学習', 'target_frequency': 3},
]

created_habits = []
for habit_data in habits_data:
    habit, created = Habit.objects.get_or_create(
        user=user,
        name=habit_data['name'],
        defaults=habit_data
    )
    created_habits.append(habit)
    print(f"{'✓ 作成' if created else '✓ 既存'}: {habit.name}")

# ログ作成（レコメンデーションには10件以上必要）
print("\n📝 ログ作成中...")
today = datetime.now().date()

for habit in created_habits:
    existing_count = HabitLog.objects.filter(habit=habit).count()
    
    if existing_count >= 15:
        print(f"  {habit.name}: 既に{existing_count}件")
        continue
    
    # 15件までログを作成
    for i in range(15 - existing_count):
        days_ago = random.randint(1, 30)
        log_date = today - timedelta(days=days_ago)
        
        if not HabitLog.objects.filter(habit=habit, date=log_date).exists():
            is_completed = random.random() > 0.2  # 80%完了
            HabitLog.objects.create(
                habit=habit,
                date=log_date,
                is_completed=is_completed,
                notes=f'テストログ'
            )
    
    total = HabitLog.objects.filter(habit=habit).count()
    print(f"  ✓ {habit.name}: {total}件")

print(f"\n✅ 完了！")
print(f"Email: {email} / Password: testpass123")
print(f"総ログ数: {HabitLog.objects.filter(habit__user=user).count()}件")
