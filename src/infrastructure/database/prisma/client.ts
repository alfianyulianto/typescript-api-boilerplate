import {PrismaMariaDb} from "@prisma/adapter-mariadb";
import {PrismaClient} from "../../../../generated/prisma/client";
import {logger} from "../../logger/winston.logger";
import {config} from "../../../config/env";

export const prisma = (): PrismaClient => {
    const adapter = new PrismaMariaDb({
        host: config.DATABASE_HOST,
        user: config.DATABASE_USER,
        password: config.DATABASE_PASSWORD,
        database: config.DATABASE_NAME,
        port: config.DATABASE_PORT,
        connectionLimit: config.DATABASE_CONNECTION_LIMIT,
        acquireTimeout: config.DATABASE_ACQUIRE_TIMEOUT,
        connectTimeout: config.DATABASE_CONNECT_TIMEOUT,
        idleTimeout: config.DATABASE_IDLE_TIMEOUT,

    });

    const prismaClient = new PrismaClient({
        adapter,
        log: [
            {
                emit: "event",
                level: "query",
            },
            {
                emit: "event",
                level: "error",
            },
            {
                emit: "event",
                level: "info",
            },
            {
                emit: "event",
                level: "warn",
            },
        ],
    });

    prismaClient.$on("query", (err) => {
        logger.info("Prisma Query", {
            ...err,
        });
    });

    prismaClient.$on("error", (err) => {
        logger.error("Prisma Error", {
            ...err,
        });
    });

    prismaClient.$on("warn", (err) => {
        logger.warn("Prisma Error", {
            ...err,
        });
    });

    prismaClient.$on("info", (err) => {
        logger.info("Prisma Info", {
            ...err,
        });
    });

    return prismaClient;
};


export const connectionDatabase = async (): Promise<void> => {
    const db = prisma();
    await db.$queryRaw`SELECT 1`.then(() => {
        logger.info("Database connected successfully");
    }).catch((err) => {
        logger.error("Failed to connect to database", {
            ...err,
        });
    });
};