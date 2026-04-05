import {inject, singleton} from "tsyringe";
import type {AuthService, JWTPayload} from "../../ports/auth-service.interface";

export interface ILogoutUseCase {
    execute(payload: JWTPayload): Promise<void>;
}

@singleton()
export class LogoutUseCase {

    constructor(@inject("JwtService") private readonly jwtService: AuthService) {
    }

    async execute(payload: JWTPayload): Promise<void> {
        await this.jwtService.revokeToken(payload);
    };
}