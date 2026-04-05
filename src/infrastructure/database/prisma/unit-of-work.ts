import {inject, singleton} from "tsyringe";
import type {UnitOfWorkCallback} from "../../../application/ports/unit-of-work.interface";
import {PrismaUserRepository} from "../repositories/prisma-user.repository";
import type {PrismaClient} from "../../../../generated/prisma/client";

@singleton()
export class UnitOfWork implements UnitOfWork {

    constructor(@inject("PrismaClient") private readonly prisma: PrismaClient) {
    }

    async executeInTransaction<T>(callback: UnitOfWorkCallback<T>): Promise<T> {
        return this.prisma.$transaction(async (tx) => {
            return callback({
                get userRepo() {
                    return new PrismaUserRepository(tx);
                },
            });
        });
    }

}