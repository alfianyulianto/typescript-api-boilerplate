import "dotenv/config";
import path from "node:path";
import * as fs from "node:fs";
import {z} from "zod";
import ms from "ms";

const envPath = path.join(process.cwd(), ".env");
if (!fs.existsSync(envPath)) {
    console.error("❗.env file not found! Copy .env.example to .env: cp .env.example .env");
    process.exit(1);
}

const envSchema = z.object({
    APP_NAME: z.string().trim().min(1),
    APP_ENV: z.enum(["development", "production"]),
    APP_PORT: z.coerce.number().default(3000),
    APP_BASE_URL: z.string().default("http://127.0.0.1"),
    APP_TIMEZONE: z.string().default("Asia/Jakarta"),

    FRONTEND_BASE_URL: z.string().trim().min(1),

    DATABASE_USER: z.string().default("mysql"),
    DATABASE_PASSWORD: z.string(),
    DATABASE_NAME: z.string().trim().min(1),
    DATABASE_HOST: z.string().default("localhost"),
    DATABASE_PORT: z.coerce.number().default(3306),

    DATABASE_CONNECTION_LIMIT: z.coerce.number().default(10),
    DATABASE_ACQUIRE_TIMEOUT: z.coerce.number().default(1000),
    DATABASE_CONNECT_TIMEOUT: z.coerce.number().default(2000),
    DATABASE_IDLE_TIMEOUT: z.coerce.number().default(1800),

    JWT_EXPIRE_DURATION: z.union([z.number(), z.string()]).default("360000").transform((val) => ms(val as ms.StringValue) / 1000),
    JWT_REFRESH_EXPIRE_DURATION: z.string().default("604800000").transform((val) => ms(val as ms.StringValue) / 1000),

    REDIS_URL: z.string().trim().default("redis://dafault:@localhost:6379"),

    STORAGE_TYPE: z.enum(["local", "s3"]).default("local"),

    AWS_REGION: z.string().trim(),
    AWS_ACCESS_KEY_ID: z.string().trim(),
    AWS_SECRET_ACCESS_KEY: z.string().trim(),
    AWS_BUCKET_NAME: z.string().trim(),

    TELEGRAM_BOT_TOKEN: z.string().optional(),
    TELEGRAM_CHAT_ID: z.string().optional(),

    SMTP_HOST: z.string().default("smtp.gmail.com"),
    SMTP_PORT: z.coerce.number().default(587),
    SMTP_USER: z.string().optional(),
    SMTP_PASSWORD: z.string().optional(),
    SMTP_FROM: z.string().optional(),
}).refine(data => !(data.STORAGE_TYPE === "s3"), {
    path: ["AWS_REGION", "AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_BUCKET_NAME"],
    message: "AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, and AWS_BUCKET_NAME should be provided when STORAGE_TYPE is 's3'",
})
    .superRefine((data, ctx) => {
        if (data.STORAGE_TYPE === "s3") {
            const awsFields: Array<keyof typeof data> = [
                "AWS_REGION",
                "AWS_ACCESS_KEY_ID",
                "AWS_SECRET_ACCESS_KEY",
                "AWS_BUCKET_NAME",
            ];

            for (const field of awsFields) {
                const raw = data[field] as unknown as string | undefined;
                if (!raw?.trim()) {
                    ctx.addIssue({
                        origin: "string",
                        code: "too_small",
                        minimum: 1,
                        path: [field],
                        message: `Too small: expected string to have >=1 characters`,
                    });
                }
            }
        }
    });

const result = envSchema.safeParse(process.env);

if (!result.success) {
    console.error("  ❌ Invalid environment variables:");

    result.error?.issues.forEach(issue => {
        console.error(`   • ${issue.path.join(".")}: ${issue.message}`);
    });

    process.exit(1);
}

export const config = result.data;