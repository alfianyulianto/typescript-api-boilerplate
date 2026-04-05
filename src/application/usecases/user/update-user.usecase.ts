import {inject, singleton} from "tsyringe";
import type {UserRepository} from "../../../domain/repositories/user.repository";
import type {UpdateUserRequest, UserResponse} from "../../dtos/user.dto";
import {User} from "../../../domain/entities/user.entity";
import {UserMapper} from "../../dtos/mappers/user.mapper";
import {logger} from "../../../infrastructure/logger/winston.logger";
import {NotFoundError} from "../../../shared/errors/app.error";
import bcrypt from "bcrypt";
import type {EmailService} from "../../ports/email-service.interface";
import {toReadableWithTime} from "../../../shared/utils/date.util";

@singleton()
export class UpdateUserUseCase {

    constructor(
        @inject("UserRepository") private readonly userRepo: UserRepository,
        @inject("EmailService") private readonly emailService: EmailService,
    ) {
    }

    async execute(request: UpdateUserRequest): Promise<UserResponse> {
        const now = new Date();
        let user: User | null = await this.userRepo.findById(request.id);
        if (!user) {
            logger.warn("User not found", {
                user_id: request.id,
                action: "update current user",
            });
            throw new NotFoundError("User not found");
        }

        if (request.password) {
            user.password = await bcrypt.hash(request.password, 10);
        }

        user.name = request.name ?? user.name;
        user.email = request.email ?? user.email;
        user.avatar = request.avatar ?? user.avatar;
        user.phone = request.phone ?? user.phone;
        user.is_active = request.is_active ?? user.is_active;
        user.role = request.role ?? user.role;
        user.updated_at = now;

        user = await this.userRepo.update(user.id, user);

        if (request.password) {
            this.emailService.sendPasswordChangedNotification(user.email, user.name, toReadableWithTime(now));
        }
        return UserMapper.toResponse(user);
    }
}