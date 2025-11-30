'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function Home() {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-xl">読み込み中...</p>
            </div>
        );
    }

    if (user) {
        return (
            <main className="min-h-screen flex flex-col items-center justify-center p-8">
                <h1 className="text-4xl font-bold mb-8">AIレコメンド付き習慣トラッカー</h1>
                <p className="text-xl mb-8">ようこそ、{user.username}さん</p>
                <Link
                    href="/dashboard"
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                    ダッシュボードへ
                </Link>
            </main>
        );
    }

    return (
        <main className="min-h-screen flex flex-col items-center justify-center p-8">
            <h1 className="text-4xl font-bold mb-4">AIレコメンド付き習慣トラッカー</h1>
            <p className="text-xl text-gray-600 mb-8 text-center max-w-2xl">
                習慣を記録・管理し、AIによるパーソナライズされたレコメンドで
                <br />
                より効果的な習慣形成をサポートします
            </p>
            <div className="flex gap-4">
                <Link
                    href="/login"
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                    ログイン
                </Link>
                <Link
                    href="/register"
                    className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
                >
                    新規登録
                </Link>
            </div>
        </main>
    );
}
