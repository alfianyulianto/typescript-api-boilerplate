import type {Schemas} from "../http/middleware/validation.midleware";
import {z} from "zod";

export const UpdateProfileSchema: Schemas = {
    body: z.object({
        name: z.string().max(255).min(1).trim(),
        email: z.email().max(255).min(1).trim(),
        password: z.string().max(255).min(6).trim().optional(),
        confirm_password: z.string().max(255).min(6).trim().optional(),
        avatar: z.file().max(2 * 1024 * 1024).mime(["image/png", "image/jpeg"]).optional(),
        phone: z.string().max(20).min(1).trim().optional(),
    }).refine(data => data.password && (data.confirm_password !== undefined), {
        path: ["confirm_password"],
        message: "Confirmation is required when password is present",

        when(payload) {
            return true;
        },
    }).refine(data => data.password === data.confirm_password, {
        path: ["confirm_password"],
        message: "Invalid confirmation not match password",

        when(payload) {
            const schema = z.object({
                password: z.string().max(255).min(6).trim(),
                confirm_password: z.string().min(6).trim(),
            });

            return schema.safeParse(payload.value).success;
        },
    }),
};

export const UpdatePasswordSchema: Schemas = {
    body: z.object({
        current_password: z.string().max(255).min(6).trim(),
        new_password: z.string().max(255).min(6).trim(),
        confirm_new_password: z.string().max(255).min(6).trim(),
    }).refine(data => !(data.current_password === data.new_password), {
        path: ["new_password"],
        message: "Invalid new password must be different with current password",
    }).refine(data => data.new_password === data.confirm_new_password, {
        path: ["confirm_new_password"],
        message: "Invalid confirmation not match new password",

        when(payload) {
            return !!payload.value;
        },
    }),
};
