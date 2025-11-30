"""
カスタム例外ハンドラー
すべてのエラーレスポンスを統一フォーマットで返却
"""
from rest_framework.views import exception_handler as drf_exception_handler
from rest_framework.exceptions import (
    ValidationError, AuthenticationFailed, 
    PermissionDenied, NotFound, MethodNotAllowed
)
from rest_framework.response import Response
from rest_framework import status
from django.db import DatabaseError
import logging

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    """
    カスタム例外ハンドラー
    すべてのエラーを統一フォーマットで返す
    """
    # DRF のデフォルトハンドラーを呼び出す
    response = drf_exception_handler(exc, context)
    
    if response is not None:
        # エラーコードとメッセージをマッピング
        error_code, error_message = map_exception_to_code(exc)
        
        custom_response_data = {
            'success': False,
            'error': {
                'code': error_code,
                'message': error_message,
                'details': response.data if isinstance(response.data, dict) else {}
            }
        }
        response.data = custom_response_data
        
        # エラーログを記録
        logger.error(f"API Error: {error_code} - {error_message}", extra={
            'exception': str(exc),
            'path': context['request'].path,
            'method': context['request'].method,
            'user': str(context['request'].user.id) if context['request'].user.is_authenticated else None
        })
    else:
        # DRF で処理されない例外（500エラーなど）
        logger.exception("Unhandled exception", extra={
            'path': context['request'].path,
            'method': context['request'].method
        })
        
        response = Response({
            'success': False,
            'error': {
                'code': 'SERVER_ERROR',
                'message': '予期しないエラーが発生しました',
                'details': {}
            }
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    return response


def map_exception_to_code(exc):
    """例外をエラーコードとメッセージにマッピング"""
    if isinstance(exc, ValidationError):
        return 'VALIDATION_ERROR', '入力データに誤りがあります'
    elif isinstance(exc, AuthenticationFailed):
        if 'expired' in str(exc).lower():
            return 'TOKEN_EXPIRED', 'トークンの有効期限が切れています'
        return 'INVALID_CREDENTIALS', '認証情報が正しくありません'
    elif isinstance(exc, PermissionDenied):
        return 'FORBIDDEN', 'このリソースにアクセスする権限がありません'
    elif isinstance(exc, NotFound):
        return 'NOT_FOUND', 'リソースが見つかりません'
    elif isinstance(exc, MethodNotAllowed):
        return 'METHOD_NOT_ALLOWED', '許可されていないメソッドです'
    elif isinstance(exc, DatabaseError):
        return 'DATABASE_ERROR', 'データベース処理中にエラーが発生しました'
    elif hasattr(exc, 'default_code'):
        # カスタム例外の場合
        return exc.default_code, str(exc.detail)
    else:
        return 'SERVER_ERROR', '予期しないエラーが発生しました'
