import type {EmailService, SendMailOption} from "../../application/ports/email-service.interface";
import {inject, injectable} from "tsyringe";
import nodemailer from "nodemailer";
import {config} from "../../config/env";
import {TemplateService} from "./template.service";
import path from "node:path";
import {logger} from "../logger/winston.logger";

@injectable()
export class NodeMailerEmailService implements EmailService {

    constructor(
        @inject("Transporter") private readonly transporter: nodemailer.Transporter,
    ) {
    }

    private async sendEmail(options: SendMailOption): Promise<void> {
        const logoPath = path.join(
            process.cwd(),
            "src",
            "infrastructure",
            "email",
            "logo-nyinauni-typescript.png",
        );
        try {
            await this.transporter.sendMail({
                from: config.SMTP_FROM,
                to: options.to,
                subject: options.subject,
                html: options.html,
                attachments: [
                    {
                        filename: "logo-nyinauni-typescript.png",
                        path: logoPath,
                        cid: "logo",
                    },
                ],
            });
        } catch (e) {
            logger.warn("Failed to send email", e);
        }
    }

    async sendWelcomeNotification(to: string, name: string, password?: string): Promise<void> {
        const html: string | null = await TemplateService.buildWelcome(name, password);
        if (html) {
            await this.sendEmail({
                to,
                subject: "Selamat Datang di Nyinauni Typescript! 🎉",
                html,
            });
        }
    };

    async sendVerifyEmailNotification(to: string, name: string, verifyUrl: string): Promise<void> {
        const html: string | null = await TemplateService.buildVerificationEmail(name, verifyUrl);
        if (html) {
            await this.sendEmail({
                to,
                subject: "Verifikasi Email Anda - Nyinauni Typescript",
                html,
            });
        }
    }

    async sendLoginNotification(to: string, name: string, loginTime: string, device: string = "Unknown Device"): Promise<void> {
        const html: string | null = await TemplateService.buildLogin(name, loginTime, device);
        if (html) {
            await this.sendEmail({
                to,
                subject: "Aktivitas Login Terdeteksi - Nyinauni Typescript",
                html,
            });
        }
    }

    async sendResetPasswordNotification(to: string, name: string, resetUrl: string): Promise<void> {
        const html: string | null = await TemplateService.buildResetPassword(name, resetUrl);
        if (html) {
            await this.sendEmail({
                to,
                subject: "Reset Password - Nyinauni Typescript",
                html,
            });
        }

    }

    async sendPasswordChangedNotification(to: string, name: string, changeTime: string): Promise<void> {
        const html: string | null = await TemplateService.buildPasswordChanged(name, changeTime);
        if (html) {
            await this.sendEmail({
                to,
                subject: "Password Berhasil Diubah - Nyinauni Typescript",
                html,
            });
        }
    }
}