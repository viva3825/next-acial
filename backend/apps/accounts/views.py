"""
認証関連のAPIビュー
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers import UserRegistrationSerializer, LoginSerializer, UserSerializer


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """ユーザー登録"""
    serializer = UserRegistrationSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        return Response({
            'success': True,
            'data': {
                'user': UserSerializer(user).data
            },
            'message': 'ユーザー登録が完了しました'
        }, status=status.HTTP_201_CREATED)
    
    # バリデーションエラーは例外ハンドラーで処理される
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    """ログイン"""
    serializer = LoginSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    email = serializer.validated_data['email']
    password = serializer.validated_data['password']
    
    user = authenticate(request, username=email, password=password)
    
    if user is None:
        return Response({
            'success': False,
            'error': {
                'code': 'INVALID_CREDENTIALS',
                'message': 'メールアドレスまたはパスワードが正しくありません',
                'details': {}
            }
        }, status=status.HTTP_401_UNAUTHORIZED)
    
    # JWTトークンを生成
    refresh = RefreshToken.for_user(user)
    
    response = Response({
        'success': True,
        'data': {
            'user': UserSerializer(user).data
        },
        'message': 'ログインしました'
    }, status=status.HTTP_200_OK)
    
    # httpOnly Cookieにトークンを設定
    response.set_cookie(
        key='access_token',
        value=str(refresh.access_token),
        httponly=True,
        secure=False,  # 開発環境ではFalse、本番環境ではTrue
        samesite='Lax',
        max_age=15 * 60  # 15分
    )
    response.set_cookie(
        key='refresh_token',
        value=str(refresh),
        httponly=True,
        secure=False,
        samesite='Lax',
        max_age=7 * 24 * 60 * 60,  # 7日
        path='/api/v1/auth/refresh'
    )
    
    return response


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout(request):
    """ログアウト"""
    response = Response({
        'success': True,
        'data': {},
        'message': 'ログアウトしました'
    }, status=status.HTTP_200_OK)
    
    # Cookieを削除
    response.delete_cookie('access_token')
    response.delete_cookie('refresh_token', path='/api/v1/auth/refresh')
    
    return response


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me(request):
    """現在のユーザー情報取得"""
    return Response({
        'success': True,
        'data': UserSerializer(request.user).data,
        'message': 'OK'
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
def refresh_token(request):
    """トークンリフレッシュ"""
    refresh_token = request.COOKIES.get('refresh_token')
    
    if not refresh_token:
        return Response({
            'success': False,
            'error': {
                'code': 'UNAUTHORIZED',
                'message': 'リフレッシュトークンがありません',
                'details': {}
            }
        }, status=status.HTTP_401_UNAUTHORIZED)
    
    try:
        refresh = RefreshToken(refresh_token)
        access_token = str(refresh.access_token)
        
        response = Response({
            'success': True,
            'data': {},
            'message': 'トークンを更新しました'
        }, status=status.HTTP_200_OK)
        
        response.set_cookie(
            key='access_token',
            value=access_token,
            httponly=True,
            secure=False,
            samesite='Lax',
            max_age=15 * 60
        )
        
        return response
    except Exception as e:
        return Response({
            'success': False,
            'error': {
                'code': 'TOKEN_EXPIRED',
                'message': 'リフレッシュトークンが無効です',
                'details': {}
            }
        }, status=status.HTTP_401_UNAUTHORIZED)
