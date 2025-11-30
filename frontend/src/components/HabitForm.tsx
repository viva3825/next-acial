'use client';

import { useState } from 'react';
import type { Habit } from '@/types';

interface HabitFormProps {
    initialData?: Partial<Habit>;
    onSubmit: (data: HabitFormData) => Promise<void>;
    onCancel: () => void;
}

export interface HabitFormData {
    name: string;
    description: string;
    category: string;
    target_frequency: number;
}

const categories = [
    '運動',
    '学習',
    '健康',
    '仕事',
    '趣味',
    'その他',
];

export default function HabitForm({ initialData, onSubmit, onCancel }: HabitFormProps) {
    const [formData, setFormData] = useState<HabitFormData>({
        name: initialData?.name || '',
        description: initialData?.description || '',
        category: initialData?.category || '',
        target_frequency: initialData?.target_frequency || 3,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!formData.name.trim()) {
            setError('習慣名は必須です');
            return;
        }

        if (formData.target_frequency < 1 || formData.target_frequency > 7) {
            setError('目標頻度は1〜7の範囲で設定してください');
            return;
        }

        setLoading(true);
        try {
            await onSubmit(formData);
        } catch (err: any) {
            setError(err.message || '保存に失敗しました');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                    {error}
                </div>
            )}

            <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    習慣名 <span className="text-red-500">*</span>
                </label>
                <input
                    type="text"
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="例：毎日ランニング"
                    required
                />
            </div>

            <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                    説明
                </label>
                <textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="この習慣について詳しく説明してください"
                    rows={3}
                />
            </div>

            <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                    カテゴリー
                </label>
                <select
                    id="category"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                    <option value="">カテゴリーを選択</option>
                    {categories.map((cat) => (
                        <option key={cat} value={cat}>
                            {cat}
                        </option>
                    ))}
                </select>
            </div>

            <div>
                <label htmlFor="target_frequency" className="block text-sm font-medium text-gray-700 mb-2">
                    目標頻度（週あたり） <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-4">
                    <input
                        type="number"
                        id="target_frequency"
                        min="1"
                        max="7"
                        value={formData.target_frequency}
                        onChange={(e) => setFormData({ ...formData, target_frequency: parseInt(e.target.value) })}
                        className="w-24 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                    />
                    <span className="text-gray-600">回/週</span>
                </div>
            </div>

            <div className="flex gap-4">
                <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? '保存中...' : initialData?.id ? '更新' : '作成'}
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition font-medium"
                >
                    キャンセル
                </button>
            </div>
        </form>
    );
}
