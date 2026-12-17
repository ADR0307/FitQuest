
import { API_ENDPOINTS } from '@src/constants/config';
import { apiRequest } from '@src/services/api-client';

import type {
    AuthResponse,
    AuthTokenResponse,
    CurrentUserResponse,
    ForgotPasswordRequest,
    LoginRequest,
    MessageResponse,
    RegisterRequest,
    ResetPasswordRequest,
} from './auth.types';

export const authService = {
    async register(
        request: RegisterRequest,
    ): Promise<AuthResponse> {
        return apiRequest<AuthResponse>(API_ENDPOINTS.auth.register, {
            method: 'POST',
            body: JSON.stringify(request),
        });
    },

    async login(
        request: LoginRequest,
    ): Promise<AuthTokenResponse> {
        return apiRequest<AuthTokenResponse>(API_ENDPOINTS.auth.login, {
            method: 'POST',
            body: JSON.stringify(request),
        });
    },

    async forgotPassword(
        request: ForgotPasswordRequest,
    ): Promise<MessageResponse> {
        const message = await apiRequest<string>(
            API_ENDPOINTS.auth.forgotPassword,
            {
                method: 'POST',
                body: JSON.stringify(request),
            },
        );

        return { message };
    },

    async resetPassword(
        request: ResetPasswordRequest,
    ): Promise<MessageResponse> {
        const message = await apiRequest<string>(
            API_ENDPOINTS.auth.resetPassword,
            {
                method: 'POST',
                body: JSON.stringify(request),
            },
        );

        return { message };
    },

    async getCurrentUser(
        accessToken: string,
    ): Promise<CurrentUserResponse> {
        return apiRequest<CurrentUserResponse>(API_ENDPOINTS.auth.me, {
            method: 'GET',
            accessToken,
        });
    },

    async logout(
        accessToken: string,
        refreshToken: string,
    ): Promise<void> {
        return apiRequest<void>(API_ENDPOINTS.auth.logout, {
            method: 'POST',
            accessToken,
            body: JSON.stringify({ refreshToken }),
        });
    },

    async refresh(
        refreshToken: string,
    ): Promise<AuthTokenResponse> {
        return apiRequest<AuthTokenResponse>(API_ENDPOINTS.auth.refresh, {
            method: 'POST',
            body: JSON.stringify({ refreshToken }),
        });
    },
};
