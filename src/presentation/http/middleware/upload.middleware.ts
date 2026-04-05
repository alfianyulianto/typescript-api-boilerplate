import {config} from "../../../config/env";
import multer from "multer";
import {type Request} from "express";
import path from "node:path";
import {AppError} from "../../../shared/errors/app.error";
import multerS3 from "multer-s3";
import {S3Client} from "@aws-sdk/client-s3";
import * as fs from "node:fs/promises";
import {logger} from "../../../infrastructure/logger/winston.logger";

export const createUpload = (subFolder: string): multer.Multer => {
    let storage: multer.StorageEngine;
    if (config.STORAGE_TYPE === "local") {
        storage = multer.diskStorage({
            destination: async (req, file, callback) => {
                const dest: string = path.join("uploads", subFolder);
                await fs.mkdir(dest, {recursive: true}).catch((err) => {
                    throw new AppError("Failed to create uploads directory", 500);
                });
                callback(null, dest);
            },
            filename(req: Request, file: Express.Multer.File, callback: (error: (Error | null), filename: string) => void) {
                callback(null, Date.now() + path.extname(file.originalname));
            },
        });
    } else {
        const s3 = new S3Client({
            region: config.AWS_REGION,
            credentials: {
                accessKeyId: config.AWS_ACCESS_KEY_ID,
                secretAccessKey: config.AWS_SECRET_ACCESS_KEY,
            },
        });

        storage = multerS3({
            s3,
            bucket: process.env.AWS_BUCKET_NAME!,
            key: (req: any, file: any, cb: any) => {
                cb(null, Date.now() + path.extname(file.originalname));
            },
        });
    }

    return multer({
        storage: storage,
        fileFilter(req: Request, file: Express.Multer.File, callback: multer.FileFilterCallback) {
            const allowedTypes = [
                "image/jpeg",
                "image/png",
                "image/gif",
                "application/pdf",
                "application/msword",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            ];

            if (!allowedTypes.includes(file.mimetype)) {
                logger.warn("Invalid file type attempted to upload", {
                    "mimetype": file.mimetype,
                    "action": "upload.mimetype",
                });
                return callback(new AppError("Invalid file type. Only images and documents are allowed.", 400));
            }

            callback(null, true);
        },
        limits: {
            fileSize: 5 * 1024 * 1024, // 5MB
        },
    });
};