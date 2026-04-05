import RedisStore from "rate-limit-redis";
import {redisClient} from "../redis/redis.client";
import rateLimit, {type Options} from "express-rate-limit";
import type {NextFunction, Request, Response} from "express";
import {RateLimitError} from "../../shared/errors/app.error";
import {logger} from "../logger/winston.logger";

export const limiter = (limit: number, context: string) => {
    return rateLimit({
        windowMs: 15 * 60 * 1000,
        standardHeaders: true,
        legacyHeaders: false,
        max: limit,
        store: new RedisStore({sendCommand: (...args: string[]) => redisClient.sendCommand(args)}),
        message: `To many requests for ${context}, please try again later`,
        statusCode: 429,
        handler: (req: Request, res: Response, next: NextFunction, optionsUsed: Options) => {
            logger.warn(`Rate limit exceeded for ${context}`, {
                path: req.path,
                method: req.method,
                ip: req.ip,
                action: "rate limit",
            });

            throw new RateLimitError(optionsUsed.message, optionsUsed.statusCode);
        },
    });
};