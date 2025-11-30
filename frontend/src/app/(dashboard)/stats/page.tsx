'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { statsApi } from '@/lib/api/habits';
import type { OverviewStats } from '@/types';

export default function StatsPage() {
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    const [stats, setStats] = useState<OverviewStats | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchStats = useCallback(async () => {
        try {
            const data = await statsApi.overview();
            setStats(data);
        } catch (error) {
            console.error('統計取得エラー:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        } else if (user) {
            fetchStats();
        }
    }, [user, authLoading, router, fetchStats]);

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-xl">読み込み中...</p>
            </div>
        );
    }

    if (!user || !stats) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
                {/* ヘッダー */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">統計</h1>
                    <p className="text-gray-600">あなたの習慣トラッキングの詳細な統計情報</p>
                </div>

                {/* メイン統計 */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-lg shadow-lg text-white">
                        <h3 className="text-sm font-medium opacity-90 mb-2">総習慣数</h3>
                        <p className="text-4xl font-bold">{stats.total_habits}</p>
                        <p className="text-xs opacity-75 mt-2">作成した習慣の合計</p>
                    </div>
                    <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-lg shadow-lg text-white">
                        <h3 className="text-sm font-medium opacity-90 mb-2">アクティブな習慣</h3>
                        <p className="text-4xl font-bold">{stats.active_habits}</p>
                        <p className="text-xs opacity-75 mt-2">現在継続中の習慣</p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-lg shadow-lg text-white">
                        <h3 className="text-sm font-medium opacity-90 mb-2">全体達成率</h3>
                        <p className="text-4xl font-bold">
                            {Math.round(stats.overall_completion_rate * 100)}%
                        </p>
                        <p className="text-xs opacity-75 mt-2">すべての習慣の達成率</p>
                    </div>
                    <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-6 rounded-lg shadow-lg text-white">
                        <h3 className="text-sm font-medium opacity-90 mb-2">最長ストリーク</h3>
                        <p className="text-4xl font-bold">{stats.current_longest_streak}</p>
                        <p className="text-xs opacity-75 mt-2">連続記録日数</p>
                    </div>
                </div>

                {/* 詳細統計 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* 習慣の内訳 */}
                    <div className="bg-white p-6 rounded-lg shadow">
                        <h2 className="text-xl font-bold mb-4">習慣の内訳</h2>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-4 bg-green-50 rounded">
                                <span className="font-medium text-green-900">アクティブ</span>
                                <span className="text-2xl font-bold text-green-600">
                                    {stats.active_habits}
                                </span>
                            </div>
                            <div className="flex justify-between items-center p-4 bg-gray-50 rounded">
                                <span className="font-medium text-gray-900">非アクティブ</span>
                                <span className="text-2xl font-bold text-gray-600">
                                    {stats.total_habits - stats.active_habits}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* パフォーマンス */}
                    <div className="bg-white p-6 rounded-lg shadow">
                        <h2 className="text-xl font-bold mb-4">パフォーマンス</h2>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm font-medium text-gray-700">全体達成率</span>
                                    <span className="text-sm font-bold text-purple-600">
                                        {Math.round(stats.overall_completion_rate * 100)}%
                                    </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-3">
                                    <div
                                        className="bg-purple-600 h-3 rounded-full transition-all"
                                        style={{ width: `${stats.overall_completion_rate * 100}%` }}
                                    ></div>
                                </div>
                            </div>
                            <div className="pt-4 border-t border-gray-200">
                                <p className="text-sm text-gray-600">
                                    {stats.overall_completion_rate >= 0.8 ? (
                                        <span className="text-green-600 font-medium">
                                            🎉 素晴らしい！目標達成に向けて順調です！
                                        </span>
                                    ) : stats.overall_completion_rate >= 0.5 ? (
                                        <span className="text-blue-600 font-medium">
                                            💪 良いペースです！この調子で続けましょう！
                                        </span>
                                    ) : (
                                        <span className="text-orange-600 font-medium">
                                            📈 もう少し頑張りましょう！小さな一歩から始めましょう。
                                        </span>
                                    )}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* ストリーク情報 */}
                    <div className="bg-white p-6 rounded-lg shadow">
                        <h2 className="text-xl font-bold mb-4">ストリーク</h2>
                        <div className="text-center py-8">
                            <div className="inline-flex items-center justify-center w-24 h-24 bg-orange-100 rounded-full mb-4">
                                <span className="text-4xl">🔥</span>
                            </div>
                            <p className="text-4xl font-bold text-orange-600 mb-2">
                                {stats.current_longest_streak}日
                            </p>
                            <p className="text-gray-600">最長連続記録</p>
                        </div>
                    </div>

                    {/* モチベーション */}
                    <div className="bg-white p-6 rounded-lg shadow">
                        <h2 className="text-xl font-bold mb-4">あなたの成長</h2>
                        <div className="space-y-4">
                            {stats.total_habits > 0 && (
                                <div className="p-4 bg-blue-50 rounded">
                                    <p className="text-sm text-blue-900">
                                        <span className="font-bold">{stats.total_habits}</span>
                                        個の習慣を作成しました！
                                    </p>
                                </div>
                            )}
                            {stats.active_habits > 0 && (
                                <div className="p-4 bg-green-50 rounded">
                                    <p className="text-sm text-green-900">
                                        現在<span className="font-bold">{stats.active_habits}</span>
                                        個の習慣を継続中です！
                                    </p>
                                </div>
                            )}
                            {stats.current_longest_streak > 7 && (
                                <div className="p-4 bg-orange-50 rounded">
                                    <p className="text-sm text-orange-900">
                                        🏆 {stats.current_longest_streak}日間連続記録達成！すごい！
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
