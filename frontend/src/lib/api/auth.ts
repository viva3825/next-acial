/**
 * 認証API
 */
import { api } from '../api';
import type { User } from '@/types';

export const authApi = {
    /**
     * ユーザー登録
     */
    register: async (data: {
        email: string;
        username: string;
        password: string;
    }): Promise<{ user: User }> => {
        return api.post('/api/v1/auth/register', data);
    },

    /**
     * ログイン
     */
    login: async (data: {
        email: string;
        password: string;
    }): Promise<{ user: User }> => {
        return api.post('/api/v1/auth/login', data);
    },

    /**
     * ログアウト
     */
    logout: async (): Promise<void> => {
        return api.post('/api/v1/auth/logout');
    },

    /**
     * 現在のユーザー情報取得
     */
    me: async (): Promise<User> => {
        return api.get('/api/v1/auth/me');
    },

    /**
     * トークンリフレッシュ
     */
    refresh: async (): Promise<void> => {
        return api.post('/api/v1/auth/refresh');
    },
};
