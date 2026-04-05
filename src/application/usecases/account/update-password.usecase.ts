import {inject, singleton} from "tsyringe";
import type {UserRepository} from "../../../domain/repositories/user.repository";
import type {UserResponse} from "../../dtos/user.dto";
import {BusinessLogicError, NotFoundError} from "../../../shared/errors/app.error";
import {logger} from "../../../infrastructure/logger/winston.logger";
import bcrypt from "bcrypt";
import type {User} from "../../../domain/entities/user.entity";
import {UserMapper} from "../../dtos/mappers/user.mapper";
import type {UpdatePasswordRequest} from "../../dtos/account.dto";
import type {EmailService} from "../../ports/email-service.interface";
import {toReadableWithTime} from "../../../shared/utils/date.util";

@singleton()
export class UpdatePasswordUseCase {

    constructor(
        @inject("UserRepository") private readonly userRepo: UserRepository,
        @inject("EmailService") private readonly emailService: EmailService,
    ) {
    }

    async execute(id: string, request: UpdatePasswordRequest): Promise<UserResponse> {
        const now = new Date();
        let user: User | null = await this.userRepo.findById(id);
        if (!user) {
            logger.warn("User not found", {
                user_id: id,
                action: "update password",
            });
            throw new NotFoundError("User not found");
        }
        user.updated_at = now;

        const comparePassword = await bcrypt.compare(request.current_password, user.password);
        if (!comparePassword) {
            logger.warn("Invalid password attempt", {
                user_id: id,
                action: "update password",
            });
            throw new BusinessLogicError("Current password is incorrect");
        }

        user.password = await bcrypt.hash(request.new_password, 10);

        user = await this.userRepo.update(id, user);

        this.emailService.sendPasswordChangedNotification(user.email, user.name, toReadableWithTime(now));

        return UserMapper.toResponse(user);
    }
}