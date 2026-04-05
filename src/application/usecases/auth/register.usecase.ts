import type {RegisterUserRequest} from "../../dtos/auth.dto";

import bcrypt from "bcrypt";
import type {UserRepository} from "../../../domain/repositories/user.repository";
import type {AvailabilityEmailRequest, AvailabilityResponse} from "../../dtos/availability.dto";
import {inject, singleton} from "tsyringe";
import {User} from "../../../domain/entities/user.entity";
import {Role} from "../../../../generated/prisma/enums";
import {v4 as uuid} from "uuid";
import type {UserResponse} from "../../dtos/user.dto";
import {UserMapper} from "../../dtos/mappers/user.mapper";
import {logger} from "../../../infrastructure/logger/winston.logger";
import {AppError} from "../../../shared/errors/app.error";
import type {EmailService} from "../../ports/email-service.interface";

@singleton()
export class RegisterUseCase {

    constructor(
        @inject("UserRepository") private readonly userRepo: UserRepository,
        @inject("EmailService") private readonly emailService: EmailService,
    ) {
    }

    async execute(request: RegisterUserRequest): Promise<UserResponse> {
        let user: User | null = await this.userRepo.findByEmail(request.email);
        if (user) {
            logger.warn("User is already registered", {
                email: user.email,
                action: "register user",
            });
            throw new AppError("User is already registered", 400);
        }

        request.password = await bcrypt.hash(request.password, 10);

        delete request.confirm_password;

        user = User.create({
            name: request.name,
            email: request.email,
            password: request.password,
            is_active: true,
            role: Role.User,
        }, uuid());
        user = await this.userRepo.create(user);

        this.emailService.sendWelcomeNotification(user.email, user.name);

        return UserMapper.toResponse(user);
    }

    async checkAvailabilityEmail(request: AvailabilityEmailRequest): Promise<AvailabilityResponse> {
        const user: User | null = await this.userRepo.findByEmail(request.email);
        return !user ? {availability: true} : {availability: false};
    };
}