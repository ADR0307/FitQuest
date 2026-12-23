import { USER_API_BASE_URL, API_ENDPOINTS } from '@src/constants/config';
import { ApiError } from '@src/services/api-client';
import { tokenStorage } from '@src/features/auth/token-storage';

export interface UserProfile {
    authUserId: string;
    fullName: string | null;
    dateOfBirth: string | null;
    gender: 'MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY' | null;
    heightCm: number | null;
    weightKg: number | null;
    activityLevel:
        | 'SEDENTARY'
        | 'LIGHTLY_ACTIVE'
        | 'MODERATELY_ACTIVE'
        | 'VERY_ACTIVE'
        | 'EXTREMELY_ACTIVE'
        | null;
    fitnessGoal:
        | 'LOSE_WEIGHT'
        | 'MAINTAIN_WEIGHT'
        | 'BUILD_MUSCLE'
        | 'IMPROVE_ENDURANCE'
        | 'GENERAL_FITNESS'
        | null;
    profileImageUrl: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface UserProfileRequest {
    fullName?: string;
    dateOfBirth?: string;
    gender?: UserProfile['gender'];
    heightCm?: number;
    weightKg?: number;
    activityLevel?: UserProfile['activityLevel'];
    fitnessGoal?: UserProfile['fitnessGoal'];
    profileImageUrl?: string;
}

async function request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    body?: UserProfileRequest,
): Promise<T> {
    const accessToken = await tokenStorage.getAccessToken();

    if (!accessToken) {
        throw new ApiError(401, 'You are not authenticated.');
    }

    const response = await fetch(
        `${USER_API_BASE_URL}${API_ENDPOINTS.user.profile}`,
        {
            method,
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${accessToken}`,
            },
            ...(body ? { body: JSON.stringify(body) } : {}),
        },
    );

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
        const message =
            typeof data === 'object' &&
            data !== null &&
            'message' in data &&
            typeof data.message === 'string'
                ? data.message
                : 'An unexpected error occurred. Please try again.';

        throw new ApiError(response.status, message);
    }

    return data as T;
}

export const userService = {
    getProfile(): Promise<UserProfile> {
        return request<UserProfile>('GET');
    },

    createProfile(data: UserProfileRequest): Promise<UserProfile> {
        return request<UserProfile>('POST', data);
    },

    updateProfile(data: UserProfileRequest): Promise<UserProfile> {
        return request<UserProfile>('PUT', data);
    },

    deleteProfile(): Promise<void> {
        return request<void>('DELETE');
    },
};