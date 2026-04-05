import type {NextFunction, Request, Response} from "express";
import {CurrentUseCase} from "../../../application/usecases/account/current.usecase";
import {inject, singleton} from "tsyringe";
import type {LogoutUseCase} from "../../../application/usecases/account/logout.usecas";
import type {UpdateProfileUseCase} from "../../../application/usecases/account/update-profile-use.case";
import type {UpdateUserRequest} from "../../../application/dtos/user.dto";
import type {UpdatePasswordUseCase} from "../../../application/usecases/account/update-password.usecase";
import type {UpdatePasswordRequest} from "../../../application/dtos/account.dto";
import {ApiResponse} from "../responses/api-response";

@singleton()
export class AccountController {

    constructor(
        @inject("CurrentUseCase") private readonly currentUseCase: CurrentUseCase,
        @inject("LogoutUseCase") private readonly logoutUseCase: LogoutUseCase,
        @inject("UpdateProfileUseCase") private readonly updateUseCase: UpdateProfileUseCase,
        @inject("UpdatePasswordUseCase") private readonly updatePasswordUseCase: UpdatePasswordUseCase,
    ) {
    }

    async current(req: Request, res: Response, next: NextFunction): Promise<void> {
        const data = await this.currentUseCase.execute(req.user?.id!);
        ApiResponse.success(res, data, "Success get current user");
    }

    async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
        await this.logoutUseCase.execute(res.locals.user);
        ApiResponse.success(res, null, "Success logout user");
    }

    async update(req: Request, res: Response, next: NextFunction): Promise<void> {
        const request: UpdateUserRequest = req.validated?.body as UpdateUserRequest;
        request.id = req.user?.id!;
        request.avatar = req.file?.path!;
        const data = await this.updateUseCase.execute(request);
        ApiResponse.success(res, data, "Success update current user");
    }

    async updatePassword(req: Request, res: Response, next: NextFunction): Promise<void> {
        const request: UpdatePasswordRequest = req.validated?.body as UpdatePasswordRequest;
        const data = await this.updatePasswordUseCase.execute(req.user?.id!, request);
        ApiResponse.success(res, data, "Success update current user password");
    }
}