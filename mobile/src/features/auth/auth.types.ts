
export interface RegisterRequest {
    email: string;
    password: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface ForgotPasswordRequest {
    email: string;
}

export interface ResetPasswordRequest {
    token: string;
    newPassword: string;
}

export interface AuthResponse {
    userId: string;
    email: string;
    emailVerified: boolean;
    message: string;
}

export interface AuthTokenResponse {
    userId: string;
    email: string;
    accessToken: string;
    refreshToken: string;
    tokenType: string;
    expiresIn: number;
}

export interface CurrentUserResponse {
    userId: string;
    email: string;
    emailVerified: boolean;
}

export interface ApiErrorResponse {
    status: number;
    error: string;
    message: string;
}

export interface MessageResponse {
    message: string;
}
