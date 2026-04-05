import {z} from "zod";
import type {Schemas} from "../http/middleware/validation.midleware";

const RegisterBody = z.object({
    name: z.string().max(255).min(1).trim(),
    email: z.email().max(255).min(1).trim(),
    password: z.string().max(255).min(6).trim(),
    confirm_password: z.string().max(255).min(6).trim(),
});

export const RegisterSchema: Schemas = {
    body: RegisterBody.refine(data => data.password === data.confirm_password, {
        path: ["confirm_password"],
        message: "Invalid confirmation not match password",

        when(payload) {
            return RegisterBody.pick({password: true, confirm_password: true}).safeParse(payload.value).success;
        },
    }),
};

export const LoginSchema: Schemas = {
    body: z.object({
        email: z.email().max(255).min(6).trim(),
        password: z.string().max(255).min(6).trim(),
    }),
};

export const AvailabilityEmailSchema: Schemas = {
    query: z.object({
        email: z.email().min(1),
    }),
};

export const RequestResetPasswordSchema: Schemas = {
    body: z.object({
        email: z.email().max(255).min(1).trim(),
    }),
};

const ResetPasswordBody = z.object({
    email: z.email().max(255).min(1).trim(),
    token: z.string().min(1).trim(),
    new_password: z.string().max(255).min(1).trim(),
    confirm_new_password: z.string().max(255).min(1).trim(),
});
export const ResetPasswordSchema: Schemas = {
    body: ResetPasswordBody.refine(data => data.new_password === data.confirm_new_password, {
        path: ["confirm_new_password"],
        message: "Invalid confirmation not match new password",

        when(payload) {
            return ResetPasswordBody.pick({
                new_password: true,
                confirm_new_password: true,
            }).safeParse(payload.value).success;
        },
    }),
};

export const RefreshTokenSchema: Schemas = {
    body: z.object({
        refresh_token: z.string().min(1).trim(),
    }),
};