/**
 * 習慣API
 */
import { api } from '../api';
import type { Habit, HabitLog, OverviewStats } from '@/types';

export const habitsApi = {
    /**
     * 習慣一覧取得
     */
    list: async (params?: {
        is_active?: boolean;
        category?: string;
    }): Promise<{ habits: Habit[]; count: number }> => {
        const query = new URLSearchParams();
        if (params?.is_active !== undefined) {
            query.append('is_active', params.is_active.toString());
        }
        if (params?.category) {
            query.append('category', params.category);
        }
        const queryString = query.toString();
        return api.get(`/api/v1/habits/${queryString ? `?${queryString}` : ''}`);
    },

    /**
     * 習慣詳細取得
     */
    get: async (id: string): Promise<Habit> => {
        return api.get(`/api/v1/habits/${id}/`);
    },

    /**
     * 習慣作成
     */
    create: async (data: {
        name: string;
        description?: string;
        target_frequency: number;
        category?: string;
    }): Promise<Habit> => {
        return api.post('/api/v1/habits/', data);
    },

    /**
     * 習慣更新
     */
    update: async (id: string, data: Partial<Habit>): Promise<Habit> => {
        return api.patch(`/api/v1/habits/${id}/`, data);
    },

    /**
     * 習慣削除
     */
    delete: async (id: string): Promise<void> => {
        return api.delete(`/api/v1/habits/${id}/`);
    },
};

export const habitLogsApi = {
    /**
     * ログ一覧取得
     */
    list: async (habitId: string, params?: {
        date_from?: string;
        date_to?: string;
        is_completed?: boolean;
        start_date?: string; // 追加
        end_date?: string;   // 追加
    }): Promise<{ logs: HabitLog[]; count: number }> => {
        const query = new URLSearchParams();
        query.append('habit_id', habitId);
        if (params?.date_from) query.append('date_from', params.date_from);
        if (params?.date_to) query.append('date_to', params.date_to);
        if (params?.start_date) query.append('date_after', params.start_date); // DRFのフィルタに合わせて調整
        if (params?.end_date) query.append('date_before', params.end_date);    // DRFのフィルタに合わせて調整
        if (params?.is_completed !== undefined) {
            query.append('is_completed', params.is_completed.toString());
        }
        const queryString = query.toString();
        return api.get(`/api/v1/habit-logs/${queryString ? `?${queryString}` : ''}`);
    },

    /**
     * ログ作成
     */
    create: async (habitId: string, data: {
        date: string;
        memo?: string;
    }): Promise<HabitLog> => {
        return api.post('/api/v1/habit-logs/', {
            habit: habitId,
            date: data.date,
            is_completed: true,
            notes: data.memo
        });
    },

    /**
     * ログ削除
     */
    delete: async (habitId: string, logId: string): Promise<void> => {
        return api.delete(`/api/v1/habit-logs/${logId}/`);
    },
};

export const statsApi = {
    /**
     * 概要統計取得
     */
    overview: async (): Promise<OverviewStats> => {
        return api.get('/api/v1/stats/overview/');
    },

    /**
     * 特定習慣の統計取得
     */
    habitStats: async (habitId: string): Promise<any> => {
        return api.get(`/api/v1/stats/habit/${habitId}/`);
    },
};
