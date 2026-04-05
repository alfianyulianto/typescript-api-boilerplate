import type {NextFunction, Request, Response} from "express";
import {logger} from "../../../infrastructure/logger/winston.logger";
import {container} from "tsyringe";
import {JwtService} from "../../../infrastructure/auth/jwt.service";

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (token) {
        req.user = await container.resolve(JwtService).verifyAccessToken(token);
        next();
        return;
    }

    logger.warn("Authentication header is missing");
    res.status(401).json({
        message: "Unauthorized",
        error: "Unauthorized - Authentication header is missing",
    });
};