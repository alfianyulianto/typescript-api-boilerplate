import type {SearchUserRequest} from "../../application/dtos/user.dto";
import type {User} from "../entities/user.entity";

export interface UserRepository {
    create(user: User): Promise<User>;

    findById(id: string): Promise<User | null>;

    update(id: string, user: User): Promise<User>;

    delete(id: string): Promise<{ count: number }>;

    findByEmail(email: string): Promise<User | null>;

    search(request: SearchUserRequest): Promise<{ users: User[], total: number }>;
}