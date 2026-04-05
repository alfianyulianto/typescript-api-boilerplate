import type {NextFunction, Request, Response} from "express";
import type {
    LoginUserRequest,
    RefreshTokenRequest,
    RegisterUserRequest,
    RequestResetPasswordRequest,
    ResetPasswordRequest,
} from "../../../application/dtos/auth.dto";
import {LoginUseCase} from "../../../application/usecases/auth/login.usecase";
import {inject, singleton} from "tsyringe";
import type {RefreshTokenUseCase} from "../../../application/usecases/auth/refresh-token.usecase";
import type {RegisterUseCase} from "../../../application/usecases/auth/register.usecase";
import type {RequestResetPasswordUseCase} from "../../../application/usecases/auth/request-reset-password.usecase";
import type {ResetPasswordUseCase} from "../../../application/usecases/auth/reset-password.usecase";
import {ApiResponse} from "../responses/api-response";
import type {AvailabilityEmailRequest} from "../../../application/dtos/availability.dto";

@singleton()
export class AuthController {
    constructor(
        @inject("RegisterUseCase") private readonly registerUseCase: RegisterUseCase,
        @inject("LoginUseCase") private readonly loginUseCase: LoginUseCase,
        @inject("RequestResetPasswordUseCase") private readonly requestResetPasswordUseCase: RequestResetPasswordUseCase,
        @inject("ResetPasswordUseCase") private readonly resetPasswordUseCase: ResetPasswordUseCase,
        @inject("RefreshTokenUseCase") private readonly refreshTokenUseCase: RefreshTokenUseCase,
    ) {
    }

    async register(req: Request, res: Response, next: NextFunction): Promise<void> {
        const request: RegisterUserRequest = req.validated?.body as RegisterUserRequest;
        const data = await this.registerUseCase.execute(request);
        ApiResponse.created(res, data, "Success register new user");
    }

    async login(req: Request, res: Response, next: NextFunction): Promise<void> {
        const request: LoginUserRequest = req.validated?.body as LoginUserRequest;
        const data = await this.loginUseCase.execute(request);
        ApiResponse.success(res, data, "Success login user");
    }

    async checkAvailabilityEmail(req: Request, res: Response, next: NextFunction): Promise<void> {
        const request: AvailabilityEmailRequest = req.validated?.query as AvailabilityEmailRequest;
        const data = await this.registerUseCase.checkAvailabilityEmail(request);
        ApiResponse.success(res, data, "Success check availability email");
    }

    async requestResetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
        const request: RequestResetPasswordRequest = req.validated?.body as RequestResetPasswordRequest;
        await this.requestResetPasswordUseCase.execute(request);
        ApiResponse.success(res, null, "Password reset request successful. Please check your email");
    }

    async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
        const request: ResetPasswordRequest = req.validated?.body as ResetPasswordRequest;
        await this.resetPasswordUseCase.execute(request);
        ApiResponse.success(res, null, "Password has been reset successfully");
    }

    async refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
        const request: RefreshTokenRequest = req.validated?.body as RefreshTokenRequest;
        const data = await this.refreshTokenUseCase.execute(request);
        ApiResponse.success(res, data, "Success refresh token");

    }
}
