import {inject, injectable} from "tsyringe";
import type {UserRepository} from "../../../domain/repositories/user.repository";
import type {User} from "../../../domain/entities/user.entity";
import {logger} from "../../../infrastructure/logger/winston.logger";
import {NotFoundError} from "../../../shared/errors/app.error";

@injectable()
export class DeleteUserUseCase {

    constructor(@inject("UserRepository") private readonly userRepo: UserRepository) {
    }

    async execute(id: string): Promise<void> {
        const user: User | null = await this.userRepo.findById(id);
        if (!user) {
            logger.warn("User not found", {
                user_id: id,
                action: "delete user",
            });
            throw new NotFoundError("User not found");
        }

        const count = await this.userRepo.delete(id);
        if (!count) {
            logger.warn("User not found", {
                user_id: id,
                action: "delete user",
            });
            throw new NotFoundError("User not found");
        }

    };
}