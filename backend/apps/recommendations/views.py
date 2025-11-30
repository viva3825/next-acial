"""
レコメンド関連のAPIビュー
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from datetime import datetime
from .ml_models import HabitRecommender
from .models import Recommendation
from apps.core.exceptions import InsufficientDataError


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_recommendations(request):
    """レコメンド取得"""
    top_n = int(request.query_params.get('top_n', 3))
    top_n = min(max(top_n, 1), 10)  # 1〜10の範囲に制限
    
    try:
        recommender = HabitRecommender(request.user)
        recommendations = recommender.get_recommendations(top_n)
        
        # レコメンド履歴を保存
        saved_recommendations = []
        for rec in recommendations:
            saved_rec = Recommendation.objects.create(
                user=request.user,
                recommended_habit=rec['habit'],
                recommendation_type='next_action',
                score=rec['score'],
                metadata=rec['metadata']
            )
            saved_recommendations.append(saved_rec)
        
        # レスポンスデータを作成（フロントエンドの型定義に合わせる）
        result = [
            {
                'id': str(saved_rec.id),
                'recommended_habit': saved_rec.recommended_habit.name if saved_rec.recommended_habit else '',
                'reason': recommendations[idx]['reason'],
                'priority': int(recommendations[idx]['score'] * 10),  # 0.0-1.0 を 0-10 の整数に変換
                'created_at': saved_rec.created_at.isoformat()
            }
            for idx, saved_rec in enumerate(saved_recommendations)
        ]
        
        return Response({
            'success': True,
            'data': {
                'recommendations': result,
                'generated_at': datetime.now().isoformat()
            },
            'message': 'OK'
        }, status=status.HTTP_200_OK)
    
    except InsufficientDataError as e:
        # カスタム例外はそのまま raise して例外ハンドラーで処理
        raise


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def recommendation_history(request):
    """レコメンド履歴取得"""
    limit = int(request.query_params.get('limit', 20))
    limit = min(max(limit, 1), 100)  # 1〜100の範囲に制限
    
    history = Recommendation.objects.filter(user=request.user)[:limit]
    
    result = [
        {
            'id': str(rec.id),
            'habit_id': str(rec.recommended_habit.id) if rec.recommended_habit else None,
            'habit_name': rec.recommended_habit.name if rec.recommended_habit else None,
            'score': rec.score,
            'recommendation_type': rec.recommendation_type,
            'created_at': rec.created_at.isoformat()
        }
        for rec in history
    ]
    
    return Response({
        'success': True,
        'data': {
            'history': result,
            'count': len(result)
        },
        'message': 'OK'
    }, status=status.HTTP_200_OK)
