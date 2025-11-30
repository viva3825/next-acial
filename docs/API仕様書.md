# API仕様書 - AIレコメンド付き習慣トラッカー

## 1. API 一覧

### 認証関連

| エンドポイント | メソッド | 説明 | 認証 |
|--------------|---------|------|------|
| `/api/v1/auth/register` | POST | 新規ユーザー登録 | 不要 |
| `/api/v1/auth/login` | POST | ログイン | 不要 |
| `/api/v1/auth/logout` | POST | ログアウト | 必要 |
| `/api/v1/auth/refresh` | POST | トークンリフレッシュ | 必要 |
| `/api/v1/auth/me` | GET | 現在のユーザー情報取得 | 必要 |

### 習慣管理

| エンドポイント | メソッド | 説明 | 認証 |
|--------------|---------|------|------|
| `/api/v1/habits` | GET | 習慣一覧取得 | 必要 |
| `/api/v1/habits` | POST | 習慣作成 | 必要 |
| `/api/v1/habits/:id` | GET | 習慣詳細取得 | 必要 |
| `/api/v1/habits/:id` | PUT | 習慣更新 | 必要 |
| `/api/v1/habits/:id` | DELETE | 習慣削除 | 必要 |

### 習慣ログ

| エンドポイント | メソッド | 説明 | 認証 |
|--------------|---------|------|------|
| `/api/v1/habit-logs` | GET | ログ一覧取得（フィルタ可能） | 必要 |
| `/api/v1/habit-logs` | POST | ログ作成 | 必要 |
| `/api/v1/habit-logs/:id` | GET | ログ詳細取得 | 必要 |
| `/api/v1/habit-logs/:id` | PUT | ログ更新 | 必要 |
| `/api/v1/habit-logs/:id` | DELETE | ログ削除 | 必要 |
| `/api/v1/habits/:habit_id/logs` | GET | 特定習慣のログ一覧 | 必要 |

### AIレコメンド

| エンドポイント | メソッド | 説明 | 認証 |
|--------------|---------|------|------|
| `/api/v1/recommendations` | GET | レコメンド取得 | 必要 |
| `/api/v1/recommendations/history` | GET | レコメンド履歴 | 必要 |

### 統計

| エンドポイント | メソッド | 説明 | 認証 |
|--------------|---------|------|------|
| `/api/v1/stats/overview` | GET | ダッシュボード統計 | 必要 |
| `/api/v1/stats/habit/:id` | GET | 特定習慣の統計 | 必要 |

---

## 2. 各エンドポイントの詳細

### 2.1 認証関連

---

#### POST `/api/v1/auth/register`
新規ユーザー登録

**Request Body**
```json
{
  "email": "user@example.com",
  "username": "testuser",
  "password": "SecureP@ssw0rd"
}
```

**Validation**
- `email`: 必須、メール形式、最大255文字、重複不可
- `username`: 必須、最小3文字、最大50文字、重複不可
- `password`: 必須、最小8文字、英数字記号を含む

**Success Response (201 Created)**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "username": "testuser",
      "created_at": "2025-11-29T10:00:00Z"
    }
  },
  "message": "ユーザー登録が完了しました"
}
```

**Error Response (400 Bad Request)**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "入力データに誤りがあります",
    "details": {
      "email": ["このメールアドレスは既に使用されています"]
    }
  }
}
```

---

#### POST `/api/v1/auth/login`
ログイン（JWT発行）

**Request Body**
```json
{
  "email": "user@example.com",
  "password": "SecureP@ssw0rd"
}
```

**Success Response (200 OK)**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "username": "testuser"
    }
  },
  "message": "ログインしました"
}
```

**Set-Cookie Header**
```
Set-Cookie: access_token=eyJhbGc...; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=900
Set-Cookie: refresh_token=eyJhbGc...; HttpOnly; Secure; SameSite=Lax; Path=/api/v1/auth/refresh; Max-Age=604800
```

**Error Response (401 Unauthorized)**
```json
{
  "success": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "メールアドレスまたはパスワードが正しくありません",
    "details": {}
  }
}
```

---

#### POST `/api/v1/auth/logout`
ログアウト（Cookie削除）

**Request Headers**
```
Cookie: access_token=...
```

**Success Response (200 OK)**
```json
{
  "success": true,
  "data": {},
  "message": "ログアウトしました"
}
```

**Set-Cookie Header（削除）**
```
Set-Cookie: access_token=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0
Set-Cookie: refresh_token=; HttpOnly; Secure; SameSite=Lax; Path=/api/v1/auth/refresh; Max-Age=0
```

---

#### GET `/api/v1/auth/me`
現在のユーザー情報取得

**Request Headers**
```
Cookie: access_token=...
```

**Success Response (200 OK)**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "username": "testuser",
    "created_at": "2025-11-29T10:00:00Z"
  },
  "message": "OK"
}
```

---

### 2.2 習慣管理

---

#### GET `/api/v1/habits`
習慣一覧取得

**Request Headers**
```
Cookie: access_token=...
```

**Query Parameters**
- `is_active` (optional): `true` または `false`（デフォルト: すべて）
- `category` (optional): カテゴリ名でフィルタ

**Success Response (200 OK)**
```json
{
  "success": true,
  "data": {
    "habits": [
      {
        "id": "770e8400-e29b-41d4-a716-446655440000",
        "name": "朝のジョギング",
        "description": "30分走る",
        "target_frequency": 5,
        "category": "健康",
        "is_active": true,
        "created_at": "2025-11-20T10:00:00Z",
        "updated_at": "2025-11-20T10:00:00Z"
      },
      {
        "id": "880e8400-e29b-41d4-a716-446655440001",
        "name": "読書",
        "description": "1日30ページ",
        "target_frequency": 7,
        "category": "学習",
        "is_active": true,
        "created_at": "2025-11-21T10:00:00Z",
        "updated_at": "2025-11-21T10:00:00Z"
      }
    ],
    "count": 2
  },
  "message": "OK"
}
```

---

#### POST `/api/v1/habits`
習慣作成

**Request Headers**
```
Cookie: access_token=...
Content-Type: application/json
```

**Request Body**
```json
{
  "name": "朝のジョギング",
  "description": "毎朝30分走る",
  "target_frequency": 5,
  "category": "健康"
}
```

**Validation**
- `name`: 必須、最大100文字
- `description`: 任意、最大500文字
- `target_frequency`: 必須、1〜7の整数
- `category`: 任意、最大50文字

**Success Response (201 Created)**
```json
{
  "success": true,
  "data": {
    "id": "770e8400-e29b-41d4-a716-446655440000",
    "name": "朝のジョギング",
    "description": "毎朝30分走る",
    "target_frequency": 5,
    "category": "健康",
    "is_active": true,
    "created_at": "2025-11-29T10:00:00Z",
    "updated_at": "2025-11-29T10:00:00Z"
  },
  "message": "習慣を作成しました"
}
```

---

#### GET `/api/v1/habits/:id`
習慣詳細取得

**Success Response (200 OK)**
```json
{
  "success": true,
  "data": {
    "id": "770e8400-e29b-41d4-a716-446655440000",
    "name": "朝のジョギング",
    "description": "毎朝30分走る",
    "target_frequency": 5,
    "category": "健康",
    "is_active": true,
    "created_at": "2025-11-29T10:00:00Z",
    "updated_at": "2025-11-29T10:00:00Z",
    "stats": {
      "total_logs": 30,
      "completed_logs": 25,
      "completion_rate": 0.83,
      "current_streak": 5
    }
  },
  "message": "OK"
}
```

**Error Response (404 Not Found)**
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "習慣が見つかりません",
    "details": {}
  }
}
```

---

#### PUT `/api/v1/habits/:id`
習慣更新

**Request Body**
```json
{
  "name": "朝のジョギング（更新）",
  "description": "毎朝40分走る",
  "target_frequency": 6,
  "category": "健康",
  "is_active": true
}
```

**Success Response (200 OK)**
```json
{
  "success": true,
  "data": {
    "id": "770e8400-e29b-41d4-a716-446655440000",
    "name": "朝のジョギング（更新）",
    "description": "毎朝40分走る",
    "target_frequency": 6,
    "category": "健康",
    "is_active": true,
    "updated_at": "2025-11-29T11:00:00Z"
  },
  "message": "習慣を更新しました"
}
```

---

#### DELETE `/api/v1/habits/:id`
習慣削除

**Success Response (200 OK)**
```json
{
  "success": true,
  "data": {},
  "message": "習慣を削除しました"
}
```

---

### 2.3 習慣ログ

---

#### GET `/api/v1/habit-logs`
ログ一覧取得

**Query Parameters**
- `habit_id` (optional): 習慣IDでフィルタ
- `date_from` (optional): 開始日（YYYY-MM-DD）
- `date_to` (optional): 終了日（YYYY-MM-DD）
- `is_completed` (optional): `true` または `false`

**Success Response (200 OK)**
```json
{
  "success": true,
  "data": {
    "logs": [
      {
        "id": "990e8400-e29b-41d4-a716-446655440000",
        "habit_id": "770e8400-e29b-41d4-a716-446655440000",
        "habit_name": "朝のジョギング",
        "date": "2025-11-29",
        "is_completed": true,
        "notes": "快晴で気持ちよかった",
        "created_at": "2025-11-29T10:00:00Z"
      }
    ],
    "count": 1
  },
  "message": "OK"
}
```

---

#### POST `/api/v1/habit-logs`
ログ作成

**Request Body**
```json
{
  "habit_id": "770e8400-e29b-41d4-a716-446655440000",
  "date": "2025-11-29",
  "is_completed": true,
  "notes": "快晴で気持ちよかった"
}
```

**Validation**
- `habit_id`: 必須、存在する習慣ID
- `date`: 必須、YYYY-MM-DD形式
- `is_completed`: 必須、boolean
- `notes`: 任意、最大1000文字

**Success Response (201 Created)**
```json
{
  "success": true,
  "data": {
    "id": "990e8400-e29b-41d4-a716-446655440000",
    "habit_id": "770e8400-e29b-41d4-a716-446655440000",
    "date": "2025-11-29",
    "is_completed": true,
    "notes": "快晴で気持ちよかった",
    "created_at": "2025-11-29T10:00:00Z"
  },
  "message": "ログを作成しました"
}
```

**Error Response (400 Bad Request) - 重複**
```json
{
  "success": false,
  "error": {
    "code": "DUPLICATE_LOG",
    "message": "この日付のログは既に存在します",
    "details": {}
  }
}
```

---

#### GET `/api/v1/habits/:habit_id/logs`
特定習慣のログ一覧

**Query Parameters**
- `date_from` (optional): 開始日
- `date_to` (optional): 終了日
- `limit` (optional): 取得件数（デフォルト: 30）

**Success Response (200 OK)**
```json
{
  "success": true,
  "data": {
    "habit": {
      "id": "770e8400-e29b-41d4-a716-446655440000",
      "name": "朝のジョギング"
    },
    "logs": [
      {
        "id": "990e8400-e29b-41d4-a716-446655440000",
        "date": "2025-11-29",
        "is_completed": true,
        "notes": "快晴で気持ちよかった"
      }
    ],
    "count": 1
  },
  "message": "OK"
}
```

---

### 2.4 AIレコメンド

---

#### GET `/api/v1/recommendations`
レコメンド取得

**Query Parameters**
- `top_n` (optional): 取得件数（デフォルト: 3、最大10）

**Success Response (200 OK)**
```json
{
  "success": true,
  "data": {
    "recommendations": [
      {
        "habit_id": "770e8400-e29b-41d4-a716-446655440000",
        "habit_name": "朝のジョギング",
        "score": 0.92,
        "reason": "最近記録していません（最終記録: 5日前）",
        "metadata": {
          "last_logged_date": "2025-11-24",
          "completion_rate": 0.85,
          "recommended_time": "morning"
        }
      },
      {
        "habit_id": "880e8400-e29b-41d4-a716-446655440001",
        "habit_name": "読書",
        "score": 0.88,
        "reason": "高い達成率を継続中です",
        "metadata": {
          "completion_rate": 0.95,
          "current_streak": 12
        }
      }
    ],
    "generated_at": "2025-11-29T10:00:00Z"
  },
  "message": "OK"
}
```

**Error Response (400 Bad Request) - データ不足**
```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_DATA",
    "message": "レコメンドを生成するには、もう少しログを記録してください（最低10件必要）",
    "details": {
      "current_log_count": 5,
      "required_log_count": 10
    }
  }
}
```

---

#### GET `/api/v1/recommendations/history`
レコメンド履歴

**Query Parameters**
- `limit` (optional): 取得件数（デフォルト: 20）

**Success Response (200 OK)**
```json
{
  "success": true,
  "data": {
    "history": [
      {
        "id": "aa0e8400-e29b-41d4-a716-446655440000",
        "habit_id": "770e8400-e29b-41d4-a716-446655440000",
        "habit_name": "朝のジョギング",
        "score": 0.92,
        "recommendation_type": "next_action",
        "created_at": "2025-11-29T10:00:00Z"
      }
    ],
    "count": 1
  },
  "message": "OK"
}
```

---

### 2.5 統計

---

#### GET `/api/v1/stats/overview`
ダッシュボード統計

**Success Response (200 OK)**
```json
{
  "success": true,
  "data": {
    "total_habits": 5,
    "active_habits": 4,
    "total_logs": 150,
    "completed_logs": 120,
    "overall_completion_rate": 0.80,
    "current_longest_streak": 12,
    "today_completed": 3,
    "today_total": 4
  },
  "message": "OK"
}
```

---

#### GET `/api/v1/stats/habit/:id`
特定習慣の統計

**Success Response (200 OK)**
```json
{
  "success": true,
  "data": {
    "habit_id": "770e8400-e29b-41d4-a716-446655440000",
    "habit_name": "朝のジョギング",
    "total_logs": 30,
    "completed_logs": 25,
    "completion_rate": 0.83,
    "current_streak": 5,
    "longest_streak": 10,
    "weekly_completion": [
      {"week": "2025-11-23", "completed": 4, "total": 5},
      {"week": "2025-11-16", "completed": 5, "total": 5}
    ]
  },
  "message": "OK"
}
```

---

## 3. 認証フロー（JWT）

### 認証の仕組み

1. **ログイン**: `/api/v1/auth/login` で認証
2. **トークン発行**: `access_token` と `refresh_token` を httpOnly Cookie で返却
3. **API リクエスト**: Cookie が自動的に送信される
4. **トークン検証**: Backend で JWT を検証
5. **トークン更新**: `access_token` 期限切れ時、`/api/v1/auth/refresh` で更新

### トークンの種類

| トークン | 有効期限 | 用途 |
|---------|---------|------|
| access_token | 15分 | API アクセス |
| refresh_token | 7日 | access_token の更新 |

### Cookie の設定

- **HttpOnly**: JavaScript からアクセス不可（XSS 対策）
- **Secure**: HTTPS のみ（本番環境）
- **SameSite=Lax**: CSRF 対策
- **Path**: access_token は `/`、refresh_token は `/api/v1/auth/refresh` のみ

---

## 4. バリデーション

### 共通バリデーション

- すべてのリクエストで Content-Type を確認
- 必須フィールドの検証
- データ型の検証
- 文字数制限の検証

### エラーメッセージ形式

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "入力データに誤りがあります",
    "details": {
      "field_name": ["エラーメッセージ1", "エラーメッセージ2"]
    }
  }
}
```

---

## 5. セキュリティ

### 認証・認可
- すべての保護されたエンドポイントで JWT 検証
- ユーザーは自分のデータのみアクセス可能

### レート制限（将来実装）
- IP ごとに 100 requests/分
- ログイン API は 5 requests/分

### CORS 設定
```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",  # 開発環境
    "https://yourdomain.com"  # 本番環境
]
CORS_ALLOW_CREDENTIALS = True
```

### HTTPSのみ（本番環境）
- すべての API は HTTPS で提供
- Cookie の Secure フラグを有効化

---

## 6. エラーコード一覧

| コード | HTTP Status | 説明 |
|--------|------------|------|
| VALIDATION_ERROR | 400 | バリデーションエラー |
| INVALID_CREDENTIALS | 401 | 認証失敗 |
| UNAUTHORIZED | 401 | 未認証 |
| FORBIDDEN | 403 | 権限なし |
| NOT_FOUND | 404 | リソースが見つからない |
| DUPLICATE_LOG | 400 | ログが重複 |
| INSUFFICIENT_DATA | 400 | データ不足 |
| SERVER_ERROR | 500 | サーバーエラー |

---

## 改訂履歴

| バージョン | 日付 | 変更内容 | 作成者 |
|-----------|------|----------|--------|
| 1.0 | 2025-11-29 | 初版作成 | AI Assistant |
