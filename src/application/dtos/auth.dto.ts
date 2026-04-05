export interface AuthResponse {
    access_token: string;
    refresh_token: string;
}

export interface RegisterUserRequest {
    name: string,
    email: string;
    password: string;
    confirm_password?: string;
}

export interface LoginUserRequest {
    email: string,
    password: string,
}

export interface RequestResetPasswordRequest {
    email: string,
}

export interface ResetPasswordRequest {
    email: string,
    new_password: string,
    confirm_new_password: string,
    token: string,
}

export interface RefreshTokenRequest {
    refresh_token: string,
};