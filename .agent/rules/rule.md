---
trigger: always_on
---

# Global Rules for next-acial Workspace

## 1. 全体方針
このワークスペースでは以下を前提とする：

- フロントエンド：**Next.js 14（App Router） + TypeScript**
- バックエンド：**Django 5 + Django REST Framework（DRF）**
- DB：**PostgreSQL**
- インフラ：**Docker + docker-compose（dev/prod 分離）**
- 認証：JWT（DRF SimpleJWT）
- AI：レコメンド機能を Python 側で実装

---

## 2. プロジェクト構造ルール

### ディレクトリ構成
- フロント：`frontend/`
- バック：`backend/`
- Docker：`infra/`
- 設計書：`docs/`

---

## 3. 命名ルール
- Backend：Python snake_case、クラスは PascalCase
- Frontend：TS/JS camelCase、コンポーネントは PascalCase
- API：RESTful、URL は kebab-case（例：/api/v1/habit-logs/）

---

## 4. API レスポンスルール
すべての API は以下の形式に従う：

成功：
```json
{
  "success": true,
  "data": { ... },
  "message": "OK"
}
```

エラー：
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "説明",
    "details": {}
  }
}
```

---

## 5. 環境変数ルール
- `.env` は作らない
- `.env.example` のみ生成
- `.gitignore` により `.env*` は絶対に Git に入れない

---

## 6. セキュリティ
- SECRET_KEY は env から取得
- CORS は Origin 指定
- JWT は httpOnly Cookie

---

## 7. 設計書生成のポリシー
- すべて Markdown
- 表形式優先
- 前提や非機能要件も必ず含める

---

## 8. 例外処理ポリシー（詳細は exception-policy.md）
- DRF の Exception Handler をカスタム
- エラーコードを統一管理

---

## 9. ログ設計（log-design.md 基準）
- API リクエスト
- API レスポンス
- エラートレース
- AI 推論ログ

---

以上のルールを全 Workflow に適用すること。