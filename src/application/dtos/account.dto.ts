export interface UpdateProfileRequest {
    id: string,
    name: string,
    email: string,
    password?: string,
    confirm_password?: string,
    avatar?: string,
    phone?: string,
}

export interface UpdatePasswordRequest {
    current_password: string;
    new_password: string;
    confirm_new_password: string;
}