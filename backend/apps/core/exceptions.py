"""
カスタム例外クラス
"""
from rest_framework.exceptions import APIException


class DuplicateLogError(APIException):
    """ログが重複している場合のエラー"""
    status_code = 400
    default_detail = 'この日付のログは既に存在します'
    default_code = 'DUPLICATE_LOG'


class InsufficientDataError(APIException):
    """データが不足している場合のエラー"""
    status_code = 400
    default_detail = 'レコメンドを生成するには、もう少しログを記録してください'
    default_code = 'INSUFFICIENT_DATA'


class ExternalServiceError(APIException):
    """外部サービスエラー"""
    status_code = 503
    default_detail = '外部サービスエラーが発生しました'
    default_code = 'EXTERNAL_SERVICE_ERROR'
