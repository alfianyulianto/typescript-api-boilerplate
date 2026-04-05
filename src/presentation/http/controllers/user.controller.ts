import {inject, injectable} from "tsyringe";
import type {CreateUserUseCase} from "../../../application/usecases/user/create-user.usecase";
import type {UpdateUserUseCase} from "../../../application/usecases/user/update-user.usecase";
import type {GetUserUseCase} from "../../../application/usecases/user/get-user.usecase";
import type {SearchUserUseCase} from "../../../application/usecases/user/search-user.usecase";
import type {NextFunction, Request, Response} from "express";
import type {CreateUserRequest, SearchUserRequest, UpdateUserRequest} from "../../../application/dtos/user.dto";
import {ApiResponse} from "../responses/api-response";
import type {DeleteUserUseCase} from "../../../application/usecases/user/delete-user.usecase";

@injectable()
export class UserController {

    constructor(
        @inject("CreateUserUseCase") private readonly createUserUseCase: CreateUserUseCase,
        @inject("GetUserUseCase") private readonly getUserUseCase: GetUserUseCase,
        @inject("UpdateUserUseCase") private readonly updateUserUseCase: UpdateUserUseCase,
        @inject("DeleteUserUseCase") private readonly deleteUserUseCase: DeleteUserUseCase,
        @inject("SearchUserUseCase") private readonly searchUserUseCase: SearchUserUseCase,
    ) {
    }

    async create(req: Request, res: Response, next: NextFunction) {
        const request: CreateUserRequest = req.validated?.body as CreateUserRequest;
        request.avatar = req.file?.path!;
        const data = await this.createUserUseCase.execute(request);
        ApiResponse.created(res, data, "Success create new user");
    }

    async get(req: Request, res: Response, next: NextFunction) {
        const id: string = req.validated?.params.id as string;
        const data = await this.getUserUseCase.execute(id);
        ApiResponse.success(res, data, "Success getting user");
    };

    async update(req: Request, res: Response, next: NextFunction) {
        const request: UpdateUserRequest = req.validated?.body;
        request.id = req.validated?.params.id;
        request.avatar = req.file?.path!;
        const data = await this.updateUserUseCase.execute(request);
        ApiResponse.success(res, data, "Success update user");
    }

    async delete(req: Request, res: Response, next: NextFunction) {
        const id: string = req.params.id as string;
        await this.deleteUserUseCase.execute(id);
        ApiResponse.success(res, null, "Success delete user");
    }

    async search(req: Request, res: Response, next: NextFunction) {
        const query = req.validated?.query;
        const request: SearchUserRequest = {
            search: query.search,
            is_active: query.is_active,
            role: query.role,
            order_by: query.order_by,
            order_direction: query.order_direction,
            page: query.page,
            per_page: query.per_page,
        } as SearchUserRequest;

        const {data, pagination} = await this.searchUserUseCase.execute(request);
        ApiResponse.paginated(res, data, pagination, "Success search user");
    }
}