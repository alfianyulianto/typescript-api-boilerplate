import type {UserRepository} from "../../../domain/repositories/user.repository";
import type {SearchUserRequest} from "../../../application/dtos/user.dto";
import {inject, singleton} from "tsyringe";
import type {PrismaClient, User as PrismaUser} from "../../../../generated/prisma/client";
import {User} from "../../../domain/entities/user.entity";
import {ErrorHandler} from "../prisma/error-handler";
import {Prisma} from "@prisma/client/extension";

@singleton()
export class PrismaUserRepository implements UserRepository {

    constructor(
        @inject("PrismaClient") private readonly prisma: PrismaClient | Prisma.TransactionClient,
    ) {
    }

    private toEntity(prismaUser: PrismaUser): User {
        return User.create({
            ...prismaUser,
        }, prismaUser.id);
    };

    async create(user: User): Promise<User> {
        try {
            const result = await this.prisma.user.create({
                data: {
                    id: user.id,
                    ...user.props,
                },
            });
            return this.toEntity(result);
        } catch (e) {
            ErrorHandler.handle(e);
        }
    }

    async delete(id: string): Promise<{ count: number }> {
        try {
            return this.prisma.user.deleteMany({
                where: {
                    id,
                },
            });
        } catch (e) {
            ErrorHandler.handle(e);
        }
    }

    async findById(id: string): Promise<User | null> {
        const result: PrismaUser | null = await this.prisma.user.findUnique({
            where: {
                id,
            },
        });
        if (!result) return null;
        return this.toEntity(result);
    }

    async update(id: string, user: User): Promise<User> {
        try {
            const {created_at, updated_at, ...data} = user.props;
            const result: PrismaUser = await this.prisma.user.update({
                where: {
                    id,
                },
                data,
            });
            return this.toEntity(result);
        } catch (e) {
            ErrorHandler.handle(e);
        }
    }


    async findByEmail(email: string): Promise<User | null> {
        const result: PrismaUser | null = await this.prisma.user.findUnique({where: {email}});
        if (!result) return null;
        return this.toEntity(result);
    }

    async search(request: SearchUserRequest): Promise<{ users: Array<User>, total: number }> {
        const filter: Array<object> = [{role: {not: "SuperAdmin"}}];

        if (request.search) {
            filter.push({
                OR: [
                    {
                        name: {
                            contains: request.search,
                        },
                    },
                    {
                        email: {
                            contains: request.search,
                        },
                    },
                    {
                        phone: {
                            contains: request.search,
                        },
                    },
                ],
            });
        }

        if (request.is_active !== undefined) {
            filter.push({
                is_active: request.is_active,
            });
        }

        if (request.role) {
            filter.push({
                role: request.role,
            });
        }

        const skip: number = (request.page - 1) * request.per_page;

        const users: PrismaUser[] = await this.prisma.user.findMany({
            where: {
                AND: filter,
            },
            orderBy: [
                {role: "asc"},
                {
                    [request.order_by!]: request.order_direction,
                },
            ],
            take: request.per_page,
            skip,
        });

        const total: number = await this.prisma.user.count({
            where: {
                AND: filter,
            },
        });

        const mappedUsers = users.map(user => this.toEntity(user));
        return {users: mappedUsers, total};
    }
}