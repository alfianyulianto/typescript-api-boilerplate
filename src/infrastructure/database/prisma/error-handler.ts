import {Prisma} from "../../../../generated/prisma/client";
import {AppError, NotFoundError} from "../../../shared/errors/app.error";
import {logger} from "../../logger/winston.logger";

export class ErrorHandler {
    static handle(error: any): never {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            logger.error("Prisma client known request error", {
                code: error.code,
                meta: error.meta,
                stack: error.stack,
                clientVersion: error.clientVersion,
            });
            switch (error.code) {
                case "2000":
                case "P2011":
                case "P2012":
                    throw new AppError("Invalid request. Please check your input", 400);
                case "P2002":
                    throw new AppError("This data already exists. Please use different values", 400);
                case "P2014":
                    throw new AppError("Invalid reference. Please provide valid data", 400);
                case "P2025":
                    throw new NotFoundError("The requested resource could not be found");
                default:
                    throw new AppError(
                        "Something went wrong. Please try again later.",
                        500,
                    );
            }
        } else if (error instanceof Prisma.PrismaClientValidationError) {
            logger.error("Prisma client validation error", {
                name: error.name,
                stack: error.stack,
                clientVersion: error.clientVersion,
            });
            throw new AppError("Invalid request. Please check your input", 500);
        }

        logger.error("Unknown database error", error);
        throw new AppError(
            "Something went wrong. Please try again later.",
            500,
        );
    }
}