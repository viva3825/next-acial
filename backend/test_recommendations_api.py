#!/usr/bin/env python
"""
レコメンデーションAPIテストスクリプト
"""
import requests
import json

# 設定
BASE_URL = "http://localhost:8000/api/v1"
EMAIL = "test@example.com"
PASSWORD = "testpass123"

def test_recommendations():
    print("=" * 60)
    print("レコメンデーションAPIテスト")
    print("=" * 60)
    
    # ステップ1: ログイン
    print("\n[1] ログイン中...")
    login_response = requests.post(
        f"{BASE_URL}/auth/login",
        json={"email": EMAIL, "password": PASSWORD}
    )
    
    if login_response.status_code != 200:
        print(f"❌ ログイン失敗: {login_response.status_code}")
        print(login_response.text)
        return
    
    login_data = login_response.json()
    print(f"✅ ログイン成功: {login_data['data']['user']['email']}")
    
    # Cookieを取得（セッション認証用）
    cookies = login_response.cookies
    
    # ステップ2: レコメンデーション取得
    print("\n[2] レコメンデーション取得中...")
    rec_response = requests.get(
        f"{BASE_URL}/recommendations/",
        cookies=cookies
    )
    
    if rec_response.status_code != 200:
        print(f"❌ レコメンデーション取得失敗: {rec_response.status_code}")
        print(rec_response.text)
        return
    
    rec_data = rec_response.json()
    
    print("✅ レコメンデーション取得成功!")
    print(f"\n📊 レスポンスデータ:")
    print(f"  success: {rec_data['success']}")
    print(f"  message: {rec_data['message']}")
    print(f"  generated_at: {rec_data['data']['generated_at']}")
    print(f"\n💡 レコメンド数: {len(rec_data['data']['recommendations'])}")
    
    # レコメンド詳細を表示
    print("\n" + "=" * 60)
    print("レコメンド詳細")
    print("=" * 60)
    
    for idx, rec in enumerate(rec_data['data']['recommendations'], 1):
        print(f"\n【レコメンド {idx}】")
        print(f"  ID: {rec.get('id', 'N/A')}")
        print(f"  習慣名: {rec.get('recommended_habit', 'N/A')}")
        print(f"  理由: {rec.get('reason', 'N/A')}")
        print(f"  優先度: {rec.get('priority', 'N/A')}/10")
        print(f"  作成日時: {rec.get('created_at', 'N/A')}")
        
        # 旧フィールドがないことを確認
        if 'habit_id' in rec or 'habit_name' in rec or 'score' in rec:
            print("  ⚠️ 警告: 旧フィールドが含まれています")
            print(f"    habit_id: {rec.get('habit_id', '未定義')}")
            print(f"    habit_name: {rec.get('habit_name', '未定義')}")
            print(f"    score: {rec.get('score', '未定義')}")
    
    # 型チェック
    print("\n" + "=" * 60)
    print("型チェック")
    print("=" * 60)
    
    all_valid = True
    for idx, rec in enumerate(rec_data['data']['recommendations'], 1):
        checks = {
            'id': isinstance(rec.get('id'), str),
            'recommended_habit': isinstance(rec.get('recommended_habit'), str),
            'reason': isinstance(rec.get('reason'), str),
            'priority': isinstance(rec.get('priority'), int),
            'created_at': isinstance(rec.get('created_at'), str),
        }
        
        print(f"\nレコメンド {idx}:")
        for field, is_valid in checks.items():
            status = "✅" if is_valid else "❌"
            print(f"  {status} {field}: {type(rec.get(field)).__name__}")
            if not is_valid:
                all_valid = False
    
    print("\n" + "=" * 60)
    if all_valid:
        print("✅ すべての型チェックに合格しました！")
    else:
        print("❌ 一部の型チェックに失敗しました。")
    print("=" * 60)
    
    return rec_data

if __name__ == "__main__":
    try:
        result = test_recommendations()
        if result:
            print("\n✅ テスト完了!")
    except Exception as e:
        print(f"\n❌ エラー発生: {e}")
        import traceback
        traceback.print_exc()
