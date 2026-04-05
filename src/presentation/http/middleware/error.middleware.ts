import {AppError, RateLimitError} from "../../../shared/errors/app.error";
import type {NextFunction, Request, Response} from "express";
import {MulterError} from "multer";
import {logger} from "../../../infrastructure/logger/winston.logger";

export const errorHandler = (err: Error | AppError, req: Request, res: Response, next: NextFunction) => {
    if (!err) {
        next();
        return;
    }

    if (err instanceof AppError) {
        res.status(err.statusCode).send({
            message: err.message,
        });
    } else if (err instanceof RateLimitError) {
        res.status(err.statusCode).json({
            message: err.message,
        });
    } else if (err instanceof MulterError) {
        switch (err.code) {
            case "LIMIT_FILE_SIZE":
                logger.warn({
                    stack: err.stack,
                    path: req.path,
                    method: req.method,
                    ...err,
                });

                res.status(400).json({
                    message: err.message,
                });
                break;
            default: {
                logger.warn({
                    stack: err.stack,
                    path: req.path,
                    method: req.method,
                    ...err,
                });

                return res.status(400).json({
                    message: err.message,
                });
            }
        }
    } else {
        logger.error(err.message, {
            stack: err.stack,
            path: req.path,
            method: req.method,
            ...err,
        });

        res.status(500).json({
            code: 500,
            message: "Internal server error",
        });
    }
};