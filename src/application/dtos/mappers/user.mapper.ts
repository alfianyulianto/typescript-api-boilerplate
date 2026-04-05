import type {User} from "../../../domain/entities/user.entity";
import type {UserResponse} from "../user.dto";
import {config} from "../../../config/env";

export class UserMapper {
    static toResponse(user: User): UserResponse {
        return {
            id: user.id!,
            name: user.name,
            email: user.email,
            email_verified_at: user.email_verified_at!,
            avatar: user.avatar ? `${config.APP_BASE_URL}:${config.APP_PORT}/${user.avatar.replace(/\\/g, "/")}` : user.avatar,
            phone: user.phone!,
            is_active: user.is_active,
            last_login_at: user.last_login_at!,
            role: user.role,
            created_at: user.created_at!,
            updated_at: user.updated_at!,
            deleted_at: user.deleted_at!,
        };
    };
}