import nodemailer from "nodemailer";
import {config} from "../../config/env";
import {logger} from "../logger/winston.logger";

export const smtpTransporter = (): nodemailer.Transporter => {
    const transporter = nodemailer.createTransport({
        host: config.SMTP_HOST,
        port: config.SMTP_PORT,
        secure: false,
        auth: {
            user: config.SMTP_USER,
            pass: config.SMTP_PASSWORD,
        },
    });

    transporter.verify().catch(err => {
        logger.warn("Failed to connect to SMTP server. Email sending will not work.", {
            ...err,
        });
    });

    return transporter;
};