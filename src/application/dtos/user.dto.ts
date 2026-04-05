export interface UserResponse {
    id: string,
    name: string,
    email: string,
    email_verified_at?: string | null,
    avatar?: string | null;
    phone?: string | null;
    is_active: boolean;
    last_login_at?: Date | null;
    role: string;
    created_at: string;
    updated_at: string | null;
    deleted_at?: string | null;
}

enum Role {
    Admin = "Admin",
    User = "User",
}

export interface CreateUserRequest {
    name: string,
    email: string,
    password: string,
    avatar?: string;
    phone?: string;
    is_active: boolean,
    role: Role;
}

export interface GetUserRequest {
    id: string,
}

export interface UpdateUserRequest {
    id: string,
    name: string,
    email: string,
    password?: string,
    confirm_password?: string,
    avatar?: string,
    phone?: string,
    is_active: boolean,
    role: Role,
}

export interface SearchUserRequest {
    search?: string,
    is_active?: boolean,
    role?: Role,
    order_by?: string,
    order_direction?: string,
    page: number,
    per_page: number,
}