# AIレコメンド付き習慣トラッカー

AIによるパーソナライズされたレコメンド機能を持つ習慣トラッカーアプリケーションです。

## 技術スタック

### フロントエンド
- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **React 18**

### バックエンド
- **Django 5**
- **Django REST Framework**
- **PostgreSQL**
- **JWT認証** (httpOnly Cookie)

### インフラ
- **Docker**
- **Docker Compose**

---

## プロジェクト構成

```
next-acial/
├── frontend/          # Next.jsフロントエンド
│   ├── src/
│   │   ├── app/       # App Routerのページ
│   │   ├── components/
│   │   ├── contexts/  # React Context
│   │   ├── lib/       # API クライアントなど
│   │   └── types/     # TypeScript型定義
│   └── Dockerfile
├── backend/           # Django バックエンド
│   ├── apps/
│   │   ├── accounts/       # ユーザー管理
│   │   ├── habits/         # 習慣管理
│   │   ├── recommendations/# AI レコメンド
│   │   └── core/           # 共通機能
│   ├── config/        # Django設定
│   └── requirements/  # Python依存関係
├── docs/              # 設計書
├── docker-compose.yml # 開発環境設定
└── .env.example       # 環境変数サンプル

```

---

## セットアップ

### 1. リポジトリのクローン

```bash
git clone <repository-url>
cd next-acial
```

### 2. 環境変数の設定

`.env.example` をコピーして `.env` を作成します：

```bash
cp .env.example .env
```

**本番環境では必ず `SECRET_KEY` と `POSTGRES_PASSWORD` を変更してください。**

### 3. Docker環境の起動

```bash
docker-compose up --build
```

初回起動時は以下の3つのサービスが立ち上がります：
- **PostgreSQL**: localhost:5432
- **Django Backend**: localhost:8000
- **Next.js Frontend**: localhost:3000

### 4. データベース初期化

別のターミナルウィンドウで以下を実行：

```bash
# マイグレーション実行
docker-compose exec backend python manage.py migrate

# スーパーユーザー作成（Django管理画面用）
docker-compose exec backend python manage.py createsuperuser
```

### 5. アクセス

- **フロントエンド**: http://localhost:3000
- **バックエンドAPI**: http://localhost:8000/api/v1/
- **Django管理画面**: http://localhost:8000/admin

---

## 開発コマンド

### フロントエンド

```bash
# 開発サーバー起動（Dockerコンテナ内で自動実行）
cd frontend
npm run dev

# ビルド
npm run build

# リント
npm run lint
```

### バックエンド

```bash
# マイグレーション作成
docker-compose exec backend python manage.py makemigrations

# マイグレーション実行
docker-compose exec backend python manage.py migrate

# テスト実行
docker-compose exec backend pytest

# カバレッジ付きテスト
docker-compose exec backend pytest --cov=apps

# Django シェル
docker-compose exec backend python manage.py shell
```

### Docker

```bash
# コンテナ起動（デタッチモード）
docker-compose up -d

# コンテナ停止
docker-compose down

# ログ確認
docker-compose logs -f

# 特定サービスのログ
docker-compose logs -f backend
docker-compose logs -f frontend

# コンテナの再ビルド
docker-compose up --build
```

---

## API ドキュメント

詳細なAPI仕様は `/docs/API仕様書.md` を参照してください。

### 主要エンドポイント

#### 認証
- `POST /api/v1/auth/register` - ユーザー登録
- `POST /api/v1/auth/login` - ログイン
- `POST /api/v1/auth/logout` - ログアウト
- `GET /api/v1/auth/me` - ユーザー情報取得

#### 習慣
- `GET /api/v1/habits` - 習慣一覧
- `POST /api/v1/habits` - 習慣作成
- `GET /api/v1/habits/:id` - 習慣詳細
- `PUT /api/v1/habits/:id` - 習慣更新
- `DELETE /api/v1/habits/:id` - 習慣削除

#### ログ
- `GET /api/v1/habit-logs` - ログ一覧
- `POST /api/v1/habit-logs` - ログ作成

#### レコメンド
- `GET /api/v1/recommendations` - レコメンド取得
- `GET /api/v1/recommendations/history` - レコメンド履歴

---

## テスト

### バックエンドテスト

```bash
# 全テスト実行
docker-compose exec backend pytest

# カバレッジレポート
docker-compose exec backend pytest --cov=apps --cov-report=html

# 特定のテストのみ実行
docker-compose exec backend pytest apps/habits/tests/test_views.py
```

---

## トラブルシューティング

### ポートが既に使用されている

```bash
# 使用中のポートを確認
lsof -i :3000  # フロントエンド
lsof -i :8000  # バックエンド
lsof -i :5432  # PostgreSQL

# プロセスを終了
kill -9 <PID>
```

### データベースに接続できない

```bash
# コンテナの状態確認
docker-compose ps

# PostgreSQLコンテナのログ確認
docker-compose logs db

# データベースをリセット
docker-compose down -v
docker-compose up --build
```

### マイグレーションエラー

```bash
# マイグレーションをリセット
docker-compose exec backend python manage.py migrate --fake <app_name> zero
docker-compose exec backend python manage.py migrate
```

---

## 本番環境デプロイ（将来実装）

本番環境用の設定ファイル `docker-compose.prod.yml` とnginx設定を使用します。

```bash
docker-compose -f docker-compose.prod.yml up -d
```

---

## ライセンス

MIT License

---

## 作成者

AI Assistant

---

## 関連ドキュメント

- [要件定義書](./docs/要件定義書.md)
- [アーキテクチャ設計書](./docs/アーキテクチャ設計書.md)
- [データベース設計書](./docs/データベース設計書.md)
- [API仕様書](./docs/API仕様書.md)
- [テスト設計書](./docs/テスト設計書.md)
