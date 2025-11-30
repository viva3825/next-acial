/**
 * 型定義
 */

export interface User {
    id: string;
    email: string;
    username: string;
    created_at: string;
}

export interface Habit {
    id: string;
    name: string;
    description?: string;
    target_frequency: number;
    category?: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    stats?: HabitStats;
}

export interface HabitStats {
    total_logs: number;
    completed_logs: number;
    completion_rate: number;
    current_streak: number;
}

export interface HabitLog {
    id: string;
    habit: string;
    habit_name?: string;
    date: string;
    is_completed: boolean;
    memo?: string;
    created_at: string;
    updated_at: string;
}

export interface Recommendation {
    id: string;
    recommended_habit: string;
    reason: string;
    priority: number;
    created_at: string;
}

export interface OverviewStats {
    total_habits: number;
    active_habits: number;
    total_logs: number;
    completed_logs: number;
    overall_completion_rate: number;
    current_longest_streak: number;
    today_total: number;
    today_completed: number;
}

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: ApiError;
}

export interface ApiError {
    code: string;
    message: string;
    details: Record<string, any>;
}
