import type {NextFunction, Request, Response} from "express";
import {ForbiddenError} from "../../../shared/errors/app.error";
import {logger} from "../../../infrastructure/logger/winston.logger";

export const authorization = (allowedRoles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const userRole = req.user?.role!;
        if (!allowedRoles.includes(userRole)) {
            logger.warn(`User with role ${userRole} attempted to access a resource requiring one of the following roles: ${allowedRoles.join(", ")}`);
            throw new ForbiddenError("Forbidden - You don't have permission to access this resource", 403);
        }

        next();
    };
};