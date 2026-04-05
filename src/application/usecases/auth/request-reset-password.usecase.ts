import type {RequestResetPasswordRequest} from "../../dtos/auth.dto";
import type {UserRepository} from "../../../domain/repositories/user.repository";
import {logger} from "../../../infrastructure/logger/winston.logger";
import {AppError, NotFoundError} from "../../../shared/errors/app.error";
import {RedisService} from "../../../infrastructure/redis/redis.service";
import {v4 as uuid} from "uuid";
import {inject, singleton} from "tsyringe";
import type {User} from "../../../domain/entities/user.entity";
import type {EmailService} from "../../ports/email-service.interface";
import {config} from "../../../config/env";

@singleton()
export class RequestResetPasswordUseCase {

    constructor(
        @inject("UserRepository") private readonly userRepo: UserRepository,
        @inject("EmailService") private readonly emailService: EmailService,
    ) {
    }

    async execute(request: RequestResetPasswordRequest): Promise<void> {
        const user: User | null = await this.userRepo.findByEmail(request.email);
        if (!user) {
            logger.warn("Email is not registered", {
                email: request.email,
                action: "request reset password",
            });
            throw new NotFoundError("Email is not registered");
        }

        const token = uuid();
        await RedisService.set(`reset_password:${user.email}`, token, 60 * 60).catch((err) => {
            logger.error("Failed to set reset password token in Redis", {
                reason: err.message,
                action: "request reset password",
            });
            throw new AppError("Request reset password failed");
        });

        const resetUrl = `${config.FRONTEND_BASE_URL}?token=${token}`;
        this.emailService.sendResetPasswordNotification(user.email, user.name, resetUrl);
    }
}