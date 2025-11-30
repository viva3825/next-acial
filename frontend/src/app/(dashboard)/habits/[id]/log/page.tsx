'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { habitsApi, habitLogsApi } from '@/lib/api/habits';
import type { Habit, HabitLog } from '@/types';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO } from 'date-fns';
import { ja } from 'date-fns/locale';

export default function HabitLogPage() {
    const router = useRouter();
    const params = useParams();
    const habitId = params?.id as string;
    const { user, loading: authLoading } = useAuth();
    const [habit, setHabit] = useState<Habit | null>(null);
    const [logs, setLogs] = useState<HabitLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [memo, setMemo] = useState('');

    const fetchData = useCallback(async () => {
        try {
            const [habitData, logsData] = await Promise.all([
                habitsApi.get(habitId),
                habitLogsApi.list(habitId, {
                    start_date: format(startOfMonth(currentMonth), 'yyyy-MM-dd'),
                    end_date: format(endOfMonth(currentMonth), 'yyyy-MM-dd'),
                }),
            ]);
            setHabit(habitData);
            setLogs(logsData.logs);
        } catch (error) {
            console.error('データ取得エラー:', error);
        } finally {
            setLoading(false);
        }
    }, [habitId, currentMonth]);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        } else if (user && habitId) {
            fetchData();
        }
    }, [user, authLoading, router, habitId, fetchData]);

    const handleLogToggle = async (date: Date) => {
        const dateStr = format(date, 'yyyy-MM-dd');
        const existingLog = logs.find((log) => log.date === dateStr);

        try {
            if (existingLog) {
                await habitLogsApi.delete(habitId, existingLog.id);
            } else {
                await habitLogsApi.create(habitId, { date: dateStr, memo });
                setMemo('');
            }
            await fetchData();
            setSelectedDate(null);
        } catch (error) {
            console.error('ログ更新エラー:', error);
        }
    };

    const renderCalendar = () => {
        const monthStart = startOfMonth(currentMonth);
        const monthEnd = endOfMonth(currentMonth);
        const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

        // 月の最初の日の曜日（0=日曜日, 6=土曜日）
        const startDayOfWeek = monthStart.getDay();

        // 曜日ヘッダーと日付を揃えるための空白セル
        const emptyCells = Array(startDayOfWeek).fill(null);

        return (
            <div className="grid grid-cols-7 gap-2">
                {['日', '月', '火', '水', '木', '金', '土'].map((day) => (
                    <div key={day} className="text-center font-bold text-gray-700 py-2">
                        {day}
                    </div>
                ))}
                {/* 月の最初の日より前の空白セル */}
                {emptyCells.map((_, index) => (
                    <div key={`empty-${index}`} className="aspect-square" />
                ))}
                {/* 実際の日付 */}
                {days.map((day) => {
                    const dateStr = format(day, 'yyyy-MM-dd');
                    const hasLog = logs.some((log) => log.date === dateStr);
                    const isSelected = selectedDate && isSameDay(day, selectedDate);
                    const isToday = isSameDay(day, new Date());

                    return (
                        <button
                            key={day.toString()}
                            onClick={() => setSelectedDate(day)}
                            className={`
                                aspect-square p-2 rounded-lg border-2 transition
                                ${hasLog ? 'bg-green-500 text-white border-green-600' : 'bg-white border-gray-200'}
                                ${isSelected ? 'ring-4 ring-blue-300' : ''}
                                ${isToday ? 'border-blue-500' : ''}
                                hover:shadow-md
                            `}
                        >
                            {format(day, 'd')}
                        </button>
                    );
                })}
            </div>
        );
    };

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-xl">読み込み中...</p>
            </div>
        );
    }

    if (!user || !habit) {
        return null;
    }

    const selectedLog = selectedDate
        ? logs.find((log) => log.date === format(selectedDate, 'yyyy-MM-dd'))
        : null;

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
                {/* ヘッダー */}
                <div className="mb-8">
                    <button
                        onClick={() => router.push('/habits')}
                        className="text-blue-600 hover:text-blue-700 mb-4"
                    >
                        ← 習慣一覧に戻る
                    </button>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{habit.name}</h1>
                    <p className="text-gray-600">週{habit.target_frequency}回の目標</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* カレンダー */}
                    <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow">
                        <div className="flex justify-between items-center mb-6">
                            <button
                                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 transition"
                            >
                                前月
                            </button>
                            <h2 className="text-xl font-bold">
                                {format(currentMonth, 'yyyy年M月', { locale: ja })}
                            </h2>
                            <button
                                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 transition"
                            >
                                次月
                            </button>
                        </div>
                        {renderCalendar()}
                    </div>

                    {/* ログ詳細 */}
                    <div className="bg-white p-6 rounded-lg shadow">
                        <h2 className="text-xl font-bold mb-4">ログ詳細</h2>
                        {selectedDate ? (
                            <div>
                                <p className="text-gray-600 mb-4">
                                    {format(selectedDate, 'yyyy年M月d日', { locale: ja })}
                                </p>
                                {selectedLog ? (
                                    <div>
                                        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded">
                                            <p className="text-green-800 font-medium">✓ 記録済み</p>
                                            {selectedLog.memo && (
                                                <p className="text-sm text-gray-600 mt-2">{selectedLog.memo}</p>
                                            )}
                                        </div>
                                        <button
                                            onClick={() => handleLogToggle(selectedDate)}
                                            className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
                                        >
                                            記録を削除
                                        </button>
                                    </div>
                                ) : (
                                    <div>
                                        <textarea
                                            value={memo}
                                            onChange={(e) => setMemo(e.target.value)}
                                            placeholder="メモ（任意）"
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4"
                                            rows={3}
                                        />
                                        <button
                                            onClick={() => handleLogToggle(selectedDate)}
                                            className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition"
                                        >
                                            記録する
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <p className="text-gray-500">カレンダーから日付を選択してください</p>
                        )}
                    </div>
                </div>

                {/* 統計 */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white p-6 rounded-lg shadow">
                        <h3 className="text-sm font-medium text-gray-500 mb-2">今月の記録</h3>
                        <p className="text-3xl font-bold text-blue-600">{logs.length}日</p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow">
                        <h3 className="text-sm font-medium text-gray-500 mb-2">今月の達成率</h3>
                        <p className="text-3xl font-bold text-green-600">
                            {Math.round((logs.length / (habit.target_frequency * 4)) * 100)}%
                        </p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow">
                        <h3 className="text-sm font-medium text-gray-500 mb-2">目標</h3>
                        <p className="text-3xl font-bold text-purple-600">週{habit.target_frequency}回</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
