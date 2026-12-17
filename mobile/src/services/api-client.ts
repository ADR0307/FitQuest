
import { API_BASE_URL } from '@src/constants/config';

export class ApiError extends Error {
    constructor(
        public readonly status: number,
        message: string,
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

interface RequestOptions extends RequestInit {
    accessToken?: string;
}

export async function apiRequest<T>(
    endpoint: string,
    options: RequestOptions = {},
): Promise<T> {
    const { accessToken, headers, ...requestOptions } = options;

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...requestOptions,
        headers: {
            'Content-Type': 'application/json',
            ...(headers as Record<string, string> | undefined),
            ...(accessToken
                ? { Authorization: `Bearer ${accessToken}` }
                : {}),
        },
    });

    if (response.status === 204) {
        return undefined as T;
    }

    const responseText = await response.text();

    let data: unknown;

    try {
        data = responseText ? JSON.parse(responseText) : null;
    } catch {
        data = responseText;
    }

    if (!response.ok) {
        const errorMessage =
            typeof data === 'object' &&
            data !== null &&
            'message' in data &&
            typeof data.message === 'string'
                ? data.message
                : 'An unexpected error occurred. Please try again.';

        throw new ApiError(response.status, errorMessage);
    }

    return data as T;
}
