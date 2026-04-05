import type {CreateUserRequest, UserResponse} from "../../dtos/user.dto";
import {User} from "../../../domain/entities/user.entity";
import {inject, injectable} from "tsyringe";
import type {UserRepository} from "../../../domain/repositories/user.repository";
import {logger} from "../../../infrastructure/logger/winston.logger";
import {AppError} from "../../../shared/errors/app.error";
import bcrypt from "bcrypt";
import {v4 as uuid} from "uuid";
import {UserMapper} from "../../dtos/mappers/user.mapper";
import type {EmailService} from "../../ports/email-service.interface";

@injectable()
export class CreateUserUseCase {

    constructor(
        @inject("UserRepository") private readonly userRepo: UserRepository,
        @inject("EmailService") private readonly emailService: EmailService,
    ) {
    }

    async execute(request: CreateUserRequest): Promise<UserResponse> {
        let user: User | null = await this.userRepo.findByEmail(request.email);
        if (user) {
            logger.warn("User is already exists", {
                email: user.email,
                action: "create user",
            });
            throw new AppError("User is already exists", 400);
        }

        const password = uuid().replace(/-/g, "").slice(0, 6);
        request.password = await bcrypt.hash(password, 10);
        
        user = User.create({
            name: request.name,
            email: request.email,
            password: request.password,
            avatar: request.avatar ?? null,
            is_active: request.is_active,
            role: request.role,
        }, uuid());
        user = await this.userRepo.create(user);

        this.emailService.sendWelcomeNotification(user.email, user.name, password);

        return UserMapper.toResponse(user);

    }
}