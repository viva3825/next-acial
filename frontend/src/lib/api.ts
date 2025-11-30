/**
 * APIクライアント
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export class ApiError extends Error {
    code: string;
    details: Record<string, any>;

    constructor(code: string, message: string, details: Record<string, any> = {}) {
        super(message);
        this.code = code;
        this.details = details;
    }
}

async function request<T = any>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const url = `${API_URL}${endpoint}`;

    const response = await fetch(url, {
        ...options,
        credentials: 'include', // Cookie を送信
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
    });

    const data = await response.json();

    if (!data.success) {
        throw new ApiError(
            data.error.code,
            data.error.message,
            data.error.details
        );
    }

    return data.data;
}

export const api = {
    get: <T = any>(endpoint: string) => request<T>(endpoint, { method: 'GET' }),

    post: <T = any>(endpoint: string, body?: any) =>
        request<T>(endpoint, {
            method: 'POST',
            body: body ? JSON.stringify(body) : undefined,
        }),

    put: <T = any>(endpoint: string, body?: any) =>
        request<T>(endpoint, {
            method: 'PUT',
            body: body ? JSON.stringify(body) : undefined,
        }),

    patch: <T = any>(endpoint: string, body?: any) =>
        request<T>(endpoint, {
            method: 'PATCH',
            body: body ? JSON.stringify(body) : undefined,
        }),

    delete: <T = any>(endpoint: string) =>
        request<T>(endpoint, { method: 'DELETE' }),
};
