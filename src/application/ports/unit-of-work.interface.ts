import type {UserRepository} from "../../domain/repositories/user.repository";

export interface UnitOfWorkCallback<T> {
    (deps: {
        userRepo: UserRepository
    }): Promise<T>;
}

export interface UnitOfWork {
    executeInTransaction<T>(callback: UnitOfWorkCallback<T>): Promise<T>;
}