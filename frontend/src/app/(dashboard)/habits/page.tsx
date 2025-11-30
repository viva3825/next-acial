'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { habitsApi } from '@/lib/api/habits';
import HabitForm, { HabitFormData } from '@/components/HabitForm';
import type { Habit } from '@/types';

export default function HabitsPage() {
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    const [habits, setHabits] = useState<Habit[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
    const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('active');

    const fetchHabits = useCallback(async () => {
        try {
            const params = filter === 'all' ? {} : { is_active: filter === 'active' };
            const data = await habitsApi.list(params);
            setHabits(data.habits);
        } catch (error) {
            console.error('習慣取得エラー:', error);
        } finally {
            setLoading(false);
        }
    }, [filter]);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        } else if (user) {
            fetchHabits();
        }
    }, [user, authLoading, router, fetchHabits]);

    const handleCreate = async (data: HabitFormData) => {
        await habitsApi.create(data);
        setShowForm(false);
        await fetchHabits();
    };

    const handleUpdate = async (data: HabitFormData) => {
        if (editingHabit) {
            await habitsApi.update(editingHabit.id, data);
            setEditingHabit(null);
            await fetchHabits();
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm('本当にこの習慣を削除しますか？')) {
            try {
                await habitsApi.delete(id);
                await fetchHabits();
            } catch (error) {
                console.error('削除エラー:', error);
                alert('削除に失敗しました');
            }
        }
    };

    const handleToggleActive = async (habit: Habit) => {
        try {
            await habitsApi.update(habit.id, { is_active: !habit.is_active });
            await fetchHabits();
        } catch (error) {
            console.error('更新エラー:', error);
            alert('更新に失敗しました');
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
                <div className="mb-8 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">習慣管理</h1>
                        <p className="text-gray-600">習慣を作成・編集・削除できます</p>
                    </div>
                    <button
                        onClick={() => setShowForm(true)}
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
                    >
                        + 新しい習慣を作成
                    </button>
                </div>

                {/* フィルター */}
                <div className="mb-6 flex gap-2">
                    <button
                        onClick={() => setFilter('active')}
                        className={`px-4 py-2 rounded-lg font-medium transition ${filter === 'active'
                            ? 'bg-blue-600 text-white'
                            : 'bg-white text-gray-700 hover:bg-gray-100'
                            }`}
                    >
                        アクティブ
                    </button>
                    <button
                        onClick={() => setFilter('inactive')}
                        className={`px-4 py-2 rounded-lg font-medium transition ${filter === 'inactive'
                            ? 'bg-blue-600 text-white'
                            : 'bg-white text-gray-700 hover:bg-gray-100'
                            }`}
                    >
                        非アクティブ
                    </button>
                    <button
                        onClick={() => setFilter('all')}
                        className={`px-4 py-2 rounded-lg font-medium transition ${filter === 'all'
                            ? 'bg-blue-600 text-white'
                            : 'bg-white text-gray-700 hover:bg-gray-100'
                            }`}
                    >
                        すべて
                    </button>
                </div>

                {/* フォーム表示 */}
                {(showForm || editingHabit) && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                            <h2 className="text-2xl font-bold mb-6">
                                {editingHabit ? '習慣を編集' : '新しい習慣を作成'}
                            </h2>
                            <HabitForm
                                initialData={editingHabit || undefined}
                                onSubmit={editingHabit ? handleUpdate : handleCreate}
                                onCancel={() => {
                                    setShowForm(false);
                                    setEditingHabit(null);
                                }}
                            />
                        </div>
                    </div>
                )}

                {/* 習慣一覧 */}
                <div className="bg-white rounded-lg shadow">
                    {habits.length === 0 ? (
                        <div className="p-12 text-center">
                            <p className="text-gray-500 mb-4">習慣が見つかりません</p>
                            <button
                                onClick={() => setShowForm(true)}
                                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                            >
                                最初の習慣を作成
                            </button>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-200">
                            {habits.map((habit) => (
                                <div key={habit.id} className="p-6 hover:bg-gray-50 transition">
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h3 className="text-xl font-semibold text-gray-900">
                                                    {habit.name}
                                                </h3>
                                                <span
                                                    className={`px-2 py-1 text-xs font-medium rounded ${habit.is_active
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                        }`}
                                                >
                                                    {habit.is_active ? 'アクティブ' : '非アクティブ'}
                                                </span>
                                            </div>
                                            {habit.description && (
                                                <p className="text-gray-600 mb-3">{habit.description}</p>
                                            )}
                                            <div className="flex gap-4 text-sm text-gray-500">
                                                <span>週{habit.target_frequency}回</span>
                                                {habit.category && (
                                                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded">
                                                        {habit.category}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex gap-2 ml-4">
                                            <button
                                                onClick={() => router.push(`/habits/${habit.id}/log`)}
                                                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition text-sm font-medium"
                                            >
                                                記録
                                            </button>
                                            <button
                                                onClick={() => setEditingHabit(habit)}
                                                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition text-sm font-medium"
                                            >
                                                編集
                                            </button>
                                            <button
                                                onClick={() => handleToggleActive(habit)}
                                                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition text-sm font-medium"
                                            >
                                                {habit.is_active ? '無効化' : '有効化'}
                                            </button>
                                            <button
                                                onClick={() => handleDelete(habit.id)}
                                                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition text-sm font-medium"
                                            >
                                                削除
                                            </button>
                                        </div>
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
