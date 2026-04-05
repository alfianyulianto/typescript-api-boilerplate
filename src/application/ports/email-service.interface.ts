export interface SendMailOption {
    to: string;
    subject: string;
    html: string;
}

export interface EmailService {
    sendWelcomeNotification(to: string, name: string, password?: string): Promise<void>;

    sendLoginNotification(to: string, name: string, loginTime: string, device?: string): Promise<void>;

    sendVerifyEmailNotification(to: string, name: string, verifyUrl: string): Promise<void>;

    sendResetPasswordNotification(to: string, name: string, resetUrl: string): Promise<void>;

    sendPasswordChangedNotification(to: string, name: string, changeTime: string): Promise<void>;
}