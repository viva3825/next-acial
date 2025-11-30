"""
Development settings
"""
from .base import *

DEBUG = True

ALLOWED_HOSTS = ['localhost', '127.0.0.1', 'backend']

# Enable detailed error pages
INTERNAL_IPS = ['127.0.0.1']
