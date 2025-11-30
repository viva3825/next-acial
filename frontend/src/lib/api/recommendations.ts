/**
 * レコメンドAPI
 */
import { api } from '../api';
import type { Recommendation } from '@/types';

export const recommendationsApi = {
    /**
     * レコメンド一覧取得
     */
    list: async (topN: number = 3): Promise<{
        recommendations: Recommendation[];
        generated_at: string;
    }> => {
        return api.get(`/api/v1/recommendations/?top_n=${topN}`);
    },

    /**
     * レコメンド履歴取得
     */
    history: async (limit: number = 20): Promise<{
        history: any[];
        count: number;
    }> => {
        return api.get(`/api/v1/recommendations/history/?limit=${limit}`);
    },
};
