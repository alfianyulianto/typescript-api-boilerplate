import express, {type Router} from "express";
import {checkEmailLimiter, loginLimiter, registerLimiter} from "../middleware/ratelimit.middleware";
import {validate} from "../middleware/validation.midleware";
import multer from "multer";
import {container} from "tsyringe";
import {AuthController} from "../controllers/auth.controller";
import {
    AvailabilityEmailSchema,
    LoginSchema,
    RefreshTokenSchema,
    RegisterSchema,
    RequestResetPasswordSchema,
    ResetPasswordSchema,
} from "../../validators/auth.validator";

export const publicRouter: Router = express.Router();

const authController = container.resolve(AuthController);

publicRouter.get("/api/auth/check-email", checkEmailLimiter, validate(AvailabilityEmailSchema), authController.checkAvailabilityEmail.bind(authController));
publicRouter.post("/api/auth/register", registerLimiter, multer().none(), validate(RegisterSchema), authController.register.bind(authController));
publicRouter.post("/api/auth/login", loginLimiter, multer().none(), validate(LoginSchema), authController.login.bind(authController));
publicRouter.post("/api/auth/request-reset-password", multer().none(), validate(RequestResetPasswordSchema), authController.requestResetPassword.bind(authController));
publicRouter.post("/api/auth/reset-password", multer().none(), validate(ResetPasswordSchema), authController.resetPassword.bind(authController));
publicRouter.post("/api/auth/refresh-token", multer().none(), validate(RefreshTokenSchema), authController.refreshToken.bind(authController));