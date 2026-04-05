import {inject, injectable} from "tsyringe";
import type {UserRepository} from "../../../domain/repositories/user.repository";
import type {SearchUserRequest, UserResponse} from "../../dtos/user.dto";
import type {Pageable} from "../../dtos/page.dto";
import {UserMapper} from "../../dtos/mappers/user.mapper";

@injectable()
export class SearchUserUseCase {
    constructor(@inject("UserRepository") private readonly userRepository: UserRepository) {
    }

    async execute(request: SearchUserRequest): Promise<Pageable<UserResponse[]>> {
        const {users, total} = await this.userRepository.search(request);
        const totalPage: number = Math.ceil(total / request.per_page);

        return {
            data: users.map(user => UserMapper.toResponse(user)),
            pagination: {
                current_page: request.page,
                per_page: request.per_page,
                total_item: total,
                total_page: totalPage,
                has_next: request.page < totalPage,
                has_prev: request.page > 1 && request.page <= totalPage,
            },
        };
    }
}