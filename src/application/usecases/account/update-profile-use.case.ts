import type {UserResponse} from "../../dtos/user.dto";
import type {UserRepository} from "../../../domain/repositories/user.repository";
import bcrypt from "bcrypt";
import {NotFoundError} from "../../../shared/errors/app.error";
import {logger} from "../../../infrastructure/logger/winston.logger";

import {inject, singleton} from "tsyringe";
import type {User} from "../../../domain/entities/user.entity";
import {UserMapper} from "../../dtos/mappers/user.mapper";
import type {UpdateProfileRequest} from "../../dtos/account.dto";
import type {EmailService} from "../../ports/email-service.interface";
import {toReadableWithTime} from "../../../shared/utils/date.util";

@singleton()
export class UpdateProfileUseCase {

    constructor(
        @inject("UserRepository") private readonly userRepo: UserRepository,
        @inject("EmailService") private readonly emailService: EmailService,
    ) {
    }

    async execute(request: UpdateProfileRequest): Promise<UserResponse> {
        const now = new Date();
        let user: User | null = await this.userRepo.findById(request.id);

        if (!user) {
            logger.warn("User not found", {
                user_id: request.id,
                action: "update current user",
            });
            throw new NotFoundError("User not found");
        }

        user.name = request.name ?? user.name;
        user.email = request.email ?? user.email;
        user.avatar = request.avatar ?? user.avatar;
        user.phone = request.phone ?? user.phone;
        user.updated_at = now;

        if (request.password && request.confirm_password) {
            user.password = await bcrypt.hash(request.password, 10);
            this.emailService.sendPasswordChangedNotification(user.email, user.name, toReadableWithTime(now));
        }

        user = await this.userRepo.update(user.id, user);

        return UserMapper.toResponse(user);
    }
}
