import type {UserRepository} from "../../../domain/repositories/user.repository";
import {NotFoundError} from "../../../shared/errors/app.error";
import {logger} from "../../../infrastructure/logger/winston.logger";
import {v4 as uuid} from "uuid";
import type {AuthResponse, RefreshTokenRequest} from "../../dtos/auth.dto";
import {inject, singleton} from "tsyringe";
import type {AuthService, JWTPayload} from "../../ports/auth-service.interface";
import type {User} from "../../../domain/entities/user.entity";

@singleton()
export class RefreshTokenUseCase {

    constructor(
        @inject("UserRepository") private readonly userRepo: UserRepository,
        @inject("JwtService") private readonly jwtService: AuthService,
    ) {
    }

    async execute(request: RefreshTokenRequest): Promise<AuthResponse> {
        let payload: JWTPayload = await this.jwtService.verifyRefreshToken(request.refresh_token);

        const user: User | null = await this.userRepo.findById(payload.id);
        if (!user) {
            logger.warn("User not found", {
                refresh_token: request.refresh_token,
                action: "refresh token",
            });
            throw new NotFoundError("User not found");
        }

        return this.jwtService.generateTokens({
            id: user.id!,
            role: user.role,
            jwtid: uuid(),
        });
    }
}