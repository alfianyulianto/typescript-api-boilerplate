import type {ResetPasswordRequest} from "../../dtos/auth.dto";
import type {UserRepository} from "../../../domain/repositories/user.repository";
import {logger} from "../../../infrastructure/logger/winston.logger";
import {AppError, NotFoundError} from "../../../shared/errors/app.error";
import {RedisService} from "../../../infrastructure/redis/redis.service";
import bcrypt from "bcrypt";
import {inject, singleton} from "tsyringe";
import type {User} from "../../../domain/entities/user.entity";
import type {EmailService} from "../../ports/email-service.interface";
import {toReadableWithTime} from "../../../shared/utils/date.util";

@singleton()
export class ResetPasswordUseCase {

    constructor(
        @inject("UserRepository") private userRepo: UserRepository,
        @inject("EmailService") private emailService: EmailService,
    ) {
    }

    async execute(request: ResetPasswordRequest): Promise<void> {
        await RedisService.get(`reset_password:${request.email}`).then((token: string | null) => {
            if (!token) {
                logger.warn("No reset password token found in Redis", {
                    email: request.email,
                    key: `reset_password:${request.email}`,
                    action: "reset password",
                });
                throw new NotFoundError("Token invalid or expired. Please try again later");
            }

            if (request.token !== token) {
                logger.debug("Invalid reset password token", {
                    token: request.token,
                    key: `reset_password:${request.token}`,
                    value: token,
                    action: "reset password",
                });
                throw new NotFoundError("Token invalid or expired. Please try again later");
            }
        }, (err) => {
            logger.error("Failed to get reset password token from Redis", {
                reason: err.message,
                stack: err.stack,
                action: "reset password",
            });
            throw new AppError("Reset password failed");
        });

        const user: User | null = await this.userRepo.findByEmail(request.email);
        if (!user) {
            logger.warn("Email is not registered", {
                email: request.email,
                action: "reset password",
            });
            throw new AppError("Email is not registered");
        }

        await RedisService.del(`reset_password:${request.email}`).catch((err) => {
            logger.error("Failed to delete reset password token from Redis", {
                reason: err.message,
                key: `reset_password:${request.email}`,
                action: "reset password",
            });
            throw new AppError("Reset password failed");
        });

        const now = new Date();

        user.password = await bcrypt.hash(request.new_password, 10);
        user.updated_at = now;

        await this.userRepo.update(user.id, user);

        this.emailService.sendPasswordChangedNotification(user.email, user.name, toReadableWithTime(now));
    }
}