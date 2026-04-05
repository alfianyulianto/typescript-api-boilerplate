import * as winston from "winston";
import {config} from "../../config/env";
import {TelegramTransport} from "./telegram.transport";

const customFormat = winston.format.printf(({level, message, timestamp, ...metadata}) => {
    return JSON.stringify({
        level,
        message,
        timestamp,
        ...metadata,
    });
});

const transports: winston.transport[] = [
    new winston.transports.Console({}),
    new winston.transports.File({
        filename: "./application.log",
    }),
];

if (config.TELEGRAM_BOT_TOKEN && config.TELEGRAM_CHAT_ID) {
    transports.push(new TelegramTransport({botToken: config.TELEGRAM_BOT_TOKEN, chatId: config.TELEGRAM_CHAT_ID}));
}

export const logger = winston.createLogger({
    level: config.APP_ENV === "production" ? "debug" : "info",
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.metadata(),
        customFormat,
    ),
    transports,
});