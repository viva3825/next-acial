---
description: 共通レスポンス仕様
---

# Response Format Specification

すべての API は以下に従う：

成功：
```json
{
  "success": true,
  "data": {},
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

HTTP 200/400/500 も記載。