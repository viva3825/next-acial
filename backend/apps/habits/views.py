"""
習慣関連のAPIビュー
"""
from rest_framework import viewsets, status
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Habit, HabitLog
from .serializers import HabitSerializer, HabitLogSerializer, HabitDetailSerializer
from .services import HabitService


class HabitViewSet(viewsets.ModelViewSet):
    """習慣のCRUD"""
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return HabitDetailSerializer
        return HabitSerializer
    
    def get_queryset(self):
        """ログインユーザーの習慣のみ取得"""
        queryset = Habit.objects.filter(user=self.request.user)
        
        # is_activeでフィルタ
        is_active = self.request.query_params.get('is_active')
        if is_active is not None:
            is_active_bool = is_active.lower() == 'true'
            queryset = queryset.filter(is_active=is_active_bool)
        
        # categoryでフィルタ
        category = self.request.query_params.get('category')
        if category:
            queryset = queryset.filter(category=category)
        
        return queryset
    
    def perform_create(self, serializer):
        """習慣作成時にユーザーを自動設定"""
        serializer.save(user=self.request.user)
    
    def create(self, request, *args, **kwargs):
        """習慣作成"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        
        return Response({
            'success': True,
            'data': serializer.data,
            'message': '習慣を作成しました'
        }, status=status.HTTP_201_CREATED)
    
    def list(self, request, *args, **kwargs):
        """習慣一覧取得"""
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        
        return Response({
            'success': True,
            'data': {
                'habits': serializer.data,
                'count': queryset.count()
            },
            'message': 'OK'
        }, status=status.HTTP_200_OK)
    
    def retrieve(self, request, *args, **kwargs):
        """習慣詳細取得"""
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        
        return Response({
            'success': True,
            'data': serializer.data,
            'message': 'OK'
        }, status=status.HTTP_200_OK)
    
    def update(self, request, *args, **kwargs):
        """習慣更新"""
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        
        return Response({
            'success': True,
            'data': serializer.data,
            'message': '習慣を更新しました'
        }, status=status.HTTP_200_OK)
    
    def destroy(self, request, *args, **kwargs):
        """習慣削除"""
        instance = self.get_object()
        self.perform_destroy(instance)
        
        return Response({
            'success': True,
            'data': {},
            'message': '習慣を削除しました'
        }, status=status.HTTP_200_OK)


class HabitLogViewSet(viewsets.ModelViewSet):
    """習慣ログのCRUD"""
    serializer_class = HabitLogSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """ログインユーザーのログのみ取得"""
        queryset = HabitLog.objects.filter(habit__user=self.request.user)
        
        # habit_idでフィルタ
        habit_id = self.request.query_params.get('habit_id')
        if habit_id:
            queryset = queryset.filter(habit_id=habit_id)
        
        # 日付範囲でフィルタ
        date_from = self.request.query_params.get('date_from')
        date_to = self.request.query_params.get('date_to')
        if date_from:
            queryset = queryset.filter(date__gte=date_from)
        if date_to:
            queryset = queryset.filter(date__lte=date_to)
        
        # is_completedでフィルタ
        is_completed = self.request.query_params.get('is_completed')
        if is_completed is not None:
            is_completed_bool = is_completed.lower() == 'true'
            queryset = queryset.filter(is_completed=is_completed_bool)
        
        return queryset
    
    def create(self, request, *args, **kwargs):
        """ログ作成"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        
        return Response({
            'success': True,
            'data': serializer.data,
            'message': 'ログを作成しました'
        }, status=status.HTTP_201_CREATED)
    
    def list(self, request, *args, **kwargs):
        """ログ一覧取得"""
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        
        return Response({
            'success': True,
            'data': {
                'logs': serializer.data,
                'count': queryset.count()
            },
            'message': 'OK'
        }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def overview_stats(request):
    """ダッシュボード統計取得"""
    service = HabitService()
    stats = service.get_user_overview_stats(request.user)
    
    return Response({
        'success': True,
        'data': stats,
        'message': 'OK'
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def habit_stats(request, habit_id):
    """特定習慣の統計取得"""
    try:
        habit = Habit.objects.get(id=habit_id, user=request.user)
    except Habit.DoesNotExist:
        return Response({
            'success': False,
            'error': {
                'code': 'NOT_FOUND',
                'message': '習慣が見つかりません',
                'details': {}
            }
        }, status=status.HTTP_404_NOT_FOUND)
    
    service = HabitService()
    stats = service.get_habit_stats(habit)
    
    return Response({
        'success': True,
        'data': {
            'habit_id': str(habit.id),
            'habit_name': habit.name,
            **stats
        },
        'message': 'OK'
    }, status=status.HTTP_200_OK)
