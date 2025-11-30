'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { recommendationsApi } from '@/lib/api/recommendations';
import { habitsApi } from '@/lib/api/habits';
import type { Recommendation } from '@/types';

export default function RecommendationsPage() {
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchRecommendations = useCallback(async () => {
        try {
            const data = await recommendationsApi.list();
            setRecommendations(data.recommendations);
        } catch (error) {
            console.error('レコメンド取得エラー:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        } else if (user) {
            fetchRecommendations();
        }
    }, [user, authLoading, router, fetchRecommendations]);

    const handleCreateHabit = async (recommendation: Recommendation) => {
        try {
            await habitsApi.create({
                name: recommendation.recommended_habit,
                description: recommendation.reason,
                category: '',
                target_frequency: 3,
            });
            alert('習慣を作成しました！');
            router.push('/habits');
        } catch (error) {
            console.error('習慣作成エラー:', error);
            alert('習慣の作成に失敗しました');
        }
    };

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
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">AIレコメンド</h1>
                    <p className="text-gray-600">
                        あなたの習慣履歴に基づいて、AIが新しい習慣を提案します
                    </p>
                </div>

                {/* レコメンド一覧 */}
                <div className="space-y-6">
                    {recommendations.length === 0 ? (
                        <div className="bg-white p-12 rounded-lg shadow text-center">
                            <p className="text-gray-500 mb-4">
                                まだレコメンドがありません
                            </p>
                            <p className="text-sm text-gray-400">
                                習慣を記録していくと、AIがあなたに最適な習慣を提案します
                            </p>
                        </div>
                    ) : (
                        recommendations.map((recommendation) => (
                            <div
                                key={recommendation.id}
                                className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-3">
                                            <span className="text-3xl">💡</span>
                                            <h2 className="text-2xl font-bold text-gray-900">
                                                {recommendation.recommended_habit}
                                            </h2>
                                        </div>
                                        <div className="mb-4">
                                            <h3 className="text-sm font-medium text-gray-500 mb-2">
                                                レコメンド理由
                                            </h3>
                                            <p className="text-gray-700">{recommendation.reason}</p>
                                        </div>
                                        <div className="flex items-center gap-4 text-sm text-gray-500">
                                            <span>
                                                優先度: {recommendation.priority}
                                            </span>
                                            <span>
                                                作成日: {new Date(recommendation.created_at).toLocaleDateString('ja-JP')}
                                            </span>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleCreateHabit(recommendation)}
                                        className="ml-4 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium whitespace-nowrap"
                                    >
                                        習慣として追加
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* AIについての説明 */}
                <div className="mt-12 bg-purple-50 border border-purple-200 rounded-lg p-6">
                    <h3 className="text-lg font-bold text-purple-900 mb-2">
                        🤖 AIレコメンドについて
                    </h3>
                    <p className="text-purple-800 text-sm">
                        このシステムは、あなたの習慣の記録パターン、達成率、カテゴリーなどを分析し、
                        あなたに最適な新しい習慣を提案します。定期的に習慣を記録することで、
                        より精度の高いレコメンドが得られます。
                    </p>
                </div>
            </div>
        </div>
    );
}
