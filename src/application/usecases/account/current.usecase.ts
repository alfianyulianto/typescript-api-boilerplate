import type {UserResponse} from "../../dtos/user.dto";
import {NotFoundError} from "../../../shared/errors/app.error";
import {logger} from "../../../infrastructure/logger/winston.logger";
import type {UserRepository} from "../../../domain/repositories/user.repository";
import {inject, singleton} from "tsyringe";
import type {User} from "../../../domain/entities/user.entity";
import {UserMapper} from "../../dtos/mappers/user.mapper";

export interface ICurrentUseCase {
    execute(id: string): Promise<UserResponse>;
}

@singleton()
export class CurrentUseCase {

    constructor(
        @inject("UserRepository") private readonly userRepo: UserRepository,
    ) {
    }

    async execute(id: string): Promise<UserResponse> {
        const user: User | null = await this.userRepo.findById(id);
        if (!user) {
            logger.warn("User not found", {
                user_id: id,
                action: "get current user",
            });

            throw new NotFoundError("User not found");
        }

        return UserMapper.toResponse(user);
    }
}