'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { habitsApi, statsApi } from '@/lib/api/habits';
import type { Habit, OverviewStats } from '@/types';

export default function DashboardPage() {
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    const [habits, setHabits] = useState<Habit[]>([]);
    const [stats, setStats] = useState<OverviewStats | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        try {
            const [habitsData, statsData] = await Promise.all([
                habitsApi.list({ is_active: true }),
                statsApi.overview(),
            ]);
            setHabits(habitsData.habits);
            setStats(statsData);
        } catch (error) {
            console.error('データ取得エラー:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        } else if (user) {
            fetchData();
        }
    }, [user, authLoading, router, fetchData]);

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-xl">読み込み中...</p>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
                {/* ヘッダー */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">ダッシュボード</h1>
                    <p className="text-gray-600">ようこそ、{user.username}さん</p>
                </div>

                {/* クイックアクション */}
                <div className="mb-8 flex gap-4">
                    <Link
                        href="/habits"
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
                    >
                        + 新しい習慣を作成
                    </Link>
                    <Link
                        href="/recommendations"
                        className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium"
                    >
                        💡 AIレコメンドを見る
                    </Link>
                </div>

                {/* 統計情報 */}
                {stats && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-sm font-medium text-gray-500">総習慣数</h3>
                            <p className="text-3xl font-bold text-blue-600">{stats.total_habits}</p>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-sm font-medium text-gray-500">アクティブな習慣</h3>
                            <p className="text-3xl font-bold text-green-600">{stats.active_habits}</p>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-sm font-medium text-gray-500">達成率</h3>
                            <p className="text-3xl font-bold text-purple-600">
                                {Math.round(stats.overall_completion_rate * 100)}%
                            </p>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-sm font-medium text-gray-500">最長ストリーク</h3>
                            <p className="text-3xl font-bold text-orange-600">
                                {stats.current_longest_streak}日
                            </p>
                        </div>
                    </div>
                )}

                {/* 習慣一覧 */}
                <div className="bg-white p-6 rounded-lg shadow">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold">習慣一覧</h2>
                        <Link
                            href="/habits"
                            className="text-blue-600 hover:text-blue-700 font-medium"
                        >
                            すべて見る →
                        </Link>
                    </div>
                    {habits.length === 0 ? (
                        <div className="text-center py-8">
                            <p className="text-gray-500 mb-4">まだ習慣が登録されていません</p>
                            <Link
                                href="/habits"
                                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                            >
                                最初の習慣を作成
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {habits.slice(0, 5).map((habit) => (
                                <div
                                    key={habit.id}
                                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition"
                                >
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="text-lg font-semibold">{habit.name}</h3>
                                            {habit.description && (
                                                <p className="text-sm text-gray-600 mt-1">{habit.description}</p>
                                            )}
                                            <div className="mt-2 flex gap-4 text-sm text-gray-500">
                                                <span>週{habit.target_frequency}回</span>
                                                {habit.category && (
                                                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded">
                                                        {habit.category}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <Link
                                            href={`/habits/${habit.id}/log`}
                                            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition text-sm font-medium"
                                        >
                                            記録する
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
