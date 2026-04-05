import path from "node:path";
import * as fs from "node:fs/promises";
import jwt, {type VerifyErrors} from "jsonwebtoken";
import {RedisService} from "../redis/redis.service";
import {logger} from "../logger/winston.logger";
import {AppError, UnauthorizedError} from "../../shared/errors/app.error";
import {
    type AuthService,
    type JWTPayload,
    type Token,
    TokenType,
} from "../../application/ports/auth-service.interface";
import {config} from "../../config/env";
import {singleton} from "tsyringe";

@singleton()
export class JwtService implements AuthService {

    private async getPrivateKey(): Promise<string> {
        return await fs.readFile(path.join(process.cwd(), "keys", "private.key"), "utf8").catch(err => {
            logger.debug("JWT private key not found. Run `npm run generate:keys` first.", {
                ...err,
                action: "get private key",
            });
            throw new AppError(
                "JWT private key not found. Run `npm run generate:keys` first.",
            );
        });
    };

    async generateTokens(payload: JWTPayload): Promise<Token> {
        const privateKey: string = await this.getPrivateKey();

        const accessToken: string = await new Promise((resolve, reject) => {
            jwt.sign(
                {...payload, type: TokenType.ACCESS_TOKEN},
                privateKey,
                {
                    algorithm: "RS256",
                    expiresIn: config.JWT_EXPIRE_DURATION,
                    jwtid: payload.jwtid,
                },
                (err, token) => {
                    if (err || !token) {
                        logger.error("Generate access token failed", {
                            reason: err!.message,
                            action: "generate access token",
                            payload: {jwtid: payload.jwtid, role: payload.role, type: payload.type},
                        });
                        return reject(new AppError("Generate token failed"));
                    }
                    resolve(token);
                },
            );
        });

        const refreshToken: string = await new Promise((resolve, reject) => {
            jwt.sign(
                {...payload, type: TokenType.REFRESH_TOKEN},
                privateKey,
                {
                    algorithm: "RS256",
                    expiresIn: config.JWT_REFRESH_EXPIRE_DURATION,
                    jwtid: payload.jwtid,
                },
                (err, token) => {
                    if (err || !token) {
                        logger.error("Generate refresh token failed", {
                            reason: err?.message,
                            action: "generate refresh token",
                            payload: {jwtid: payload.jwtid, role: payload.role, type: payload.type},
                        });
                        return reject(new AppError("Generate token failed"));
                    }
                    resolve(token);
                },
            );
        });

        await Promise.all([
            RedisService.set(`access_token:${payload.jwtid}`, payload.id, config.JWT_EXPIRE_DURATION),
            RedisService.set(`refresh_token:${payload.jwtid}`, payload.id, config.JWT_REFRESH_EXPIRE_DURATION),
        ]).catch((err) => {
            logger.error("Failed to set access token or refresh token in Redis", {
                reason: err.message,
                action: "sign token to Redis",
            });
            throw new AppError("Generate token failed");
        });

        return {
            access_token: accessToken,
            refresh_token: refreshToken,
        };
    }

    private async getPublicKey(): Promise<string> {
        return await fs.readFile(path.join(process.cwd(), "keys", "public.key"), "utf8").catch(err => {
            logger.error("JWT public key not found. Run `npm run generate:keys` first.", {
                ...err,
                action: "get public key",
            });
            throw new AppError(
                "JWT public key not found. Run `npm run generate:keys` first.",
            );
        });
    }

    async verifyAccessToken(token: string): Promise<JWTPayload> {
        const publicKey = await this.getPublicKey();
        return new Promise((resolve, reject) => {
            jwt.verify(token, publicKey, async (err: VerifyErrors | null, decoded: any) => {
                if (err || !decoded) {
                    logger.warn("Invalid token or expired", {
                        reason: err?.message,
                        action: "verify access token",
                    });
                    return reject(new UnauthorizedError("Invalid token or expired"));
                }

                if (decoded.type !== "access_token") {
                    logger.warn("Invalid access token type", {
                        access_token: token,
                        action: "verify access token",
                        decoded: {jwtid: decoded.jwtid, role: decoded.role, type: decoded.type},
                    });
                    return reject(new UnauthorizedError("Token invalid or expired"));
                }

                await RedisService.get(`access_token:${decoded.jwtid}`).then(accessResult => {
                    if (!accessResult) {
                        logger.warn("No access token found in Redis", {
                            key: `access_token:${decoded.jwtid}`,
                            action: "verify access token",
                        });
                        return reject(new UnauthorizedError("Token invalid or expired"));
                    }
                }, (err) => {
                    logger.error("Failed to get access token from Redis", {
                        reason: err,
                        key: `access_token:${decoded.jwtid}`,
                        action: "verify access token",
                    });
                    return reject(new AppError("Verify token failed"));
                });

                resolve(decoded);
            });
        });
    }

    async verifyRefreshToken(token: string): Promise<JWTPayload> {
        const publicKey = await this.getPublicKey();
        return new Promise((resolve, reject) => {
            jwt.verify(token, publicKey, async (err: any, decoded: any) => {
                if (err) {
                    logger.warn("Invalid refresh token or expired", {
                        refresh_token: token,
                        reason: err,
                    });
                    return reject(new UnauthorizedError("Invalid refresh token or expired"));
                }

                if (decoded.type !== "refresh_token") {
                    logger.warn("Invalid refresh token type", {
                        token: token,
                        action: "verify refresh token",
                        decoded: {jwtid: decoded.jwtid, role: decoded.role, type: decoded.type},
                    });
                    return reject(new UnauthorizedError("Refresh token invalid or expired"));
                }

                await RedisService.get(`refresh_token:${decoded.jwtid}`).then((refreshResult) => {
                    if (!refreshResult) {
                        logger.warn("No refresh token found in Redis", {
                            key: `refresh_token:${decoded.jwtid}`,
                            action: "verify refresh token",
                        });
                        return reject(new UnauthorizedError("Refresh token invalid or expired"));
                    }
                }, (err) => {
                    logger.error("Failed to get refresh token from Redis", {
                        reason: err,
                        key: `refresh_token:${decoded.jwtid}`,
                        action: "verify refresh token",
                    });
                    return reject(new AppError("Verify refresh token failed"));
                });

                await RedisService.keys(`*_token:${decoded.jwtid}`).then(keys => {
                    Promise.all(keys.map(key => RedisService.del(key))).catch(err => {
                        logger.error("Failed to delete old tokens from Redis", {
                            reason: err,
                            key: keys,
                            action: "verify refresh token",
                        });
                        return reject(new AppError("Verify refresh token failed"));
                    });
                });

                resolve(decoded);
            });
        });
    }

    async revokeToken(payload: JWTPayload): Promise<void> {
        await RedisService.keys(`*_token:${payload.jwtid}`).then((keys) => {
            Promise.all(keys.map(key => RedisService.del(key))).catch(err => {
                logger.error("Failed to delete tokens from Redis", {
                    reason: err,
                    key: keys,
                    action: "revoke token",
                });
                throw new AppError("Logout failed");
            });
        });
    }
}