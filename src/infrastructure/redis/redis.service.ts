import {redisClient} from "./redis.client";

export class RedisService {
    static async set(key: string, value: any, ttl?: number): Promise<string | null> {
        if (ttl) {
            return await redisClient.setEx(key, ttl, value);
        } else {
            return await redisClient.set(key, value);
        }
    }

    static async get(key: string): Promise<string | null> {
        return await redisClient.get(key);
    }

    static async del(key: string): Promise<number> {
        return await redisClient.del(key);
    };

    static async keys(pattern: string): Promise<string[]> {
        return await redisClient.keys(pattern);
    }
}