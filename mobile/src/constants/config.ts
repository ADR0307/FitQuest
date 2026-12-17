
export const API_BASE_URL =
    process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8082';

export const API_ENDPOINTS = {
    auth: {
        register: '/api/v1/auth/register',
        login: '/api/v1/auth/login',
        refresh: '/api/v1/auth/refresh',
        me: '/api/v1/auth/me',
        logout: '/api/v1/auth/logout',
        google: '/api/v1/auth/google',
        verifyEmail: '/api/v1/auth/verify-email',
        resendVerification: '/api/v1/auth/resend-verification',
        forgotPassword: '/api/v1/auth/forgot-password',
        resetPassword: '/api/v1/auth/reset-password',
    },
} as const;
