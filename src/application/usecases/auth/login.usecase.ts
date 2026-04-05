import type {AuthResponse, LoginUserRequest} from "../../dtos/auth.dto";
import {v4 as uuid} from "uuid";

import bcrypt from "bcrypt";
import type {UserRepository} from "../../../domain/repositories/user.repository";
import {UnauthorizedError} from "../../../shared/errors/app.error";
import {logger} from "../../../infrastructure/logger/winston.logger";
import type {AuthService} from "../../ports/auth-service.interface";
import {inject, singleton} from "tsyringe";
import type {User} from "../../../domain/entities/user.entity";
import type {EmailService} from "../../ports/email-service.interface";
import {toReadableWithTime} from "../../../shared/utils/date.util";

@singleton()
export class LoginUseCase {

    constructor(
        @inject("UserRepository") private readonly userRepo: UserRepository,
        @inject("JwtService") private readonly jwtService: AuthService,
        @inject("EmailService") private readonly emailService: EmailService,
    ) {
    }

    async execute(request: LoginUserRequest): Promise<AuthResponse> {
        const user: User | null = await this.userRepo.findByEmail(request.email);
        if (!user) {
            logger.warn("Failed login attempt", {
                reason: "Email or Password is incorrect",
                email: request.email,
                action: "login",
            });
            throw new UnauthorizedError("Email or Password is incorrect");
        }

        const checkPassword = await bcrypt.compare(request.password, user.password);
        if (!checkPassword) {
            logger.warn(`Failed login attempt`, {
                reason: "Email or Password is incorrect",
                email: request.email,
                action: "login",
            });
            throw new UnauthorizedError("Email or Password is incorrect");
        }

        const result = await this.jwtService.generateTokens({
            id: user.id!,
            role: user.role,
            jwtid: uuid(),
        });
        logger.info("Success login", {
            email: request.email,
            action: "login",
        });

        this.emailService.sendLoginNotification(user.email, user.name, toReadableWithTime(new Date()));

        return result;
    }
}