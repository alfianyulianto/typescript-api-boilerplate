import {createClient} from "redis";
import {logger} from "../logger/winston.logger";
import {config} from "../../config/env";

export const redisClient = await createClient({
    url: config.REDIS_URL,
}).on("error", (err) => {
    logger.error("Failed to connect to redis", {
        ...err,
    });
}).on("connect", () => {
    logger.info("Connected to redis");
}).connect();
