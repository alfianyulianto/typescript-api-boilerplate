import type {Schemas} from "../http/middleware/validation.midleware";
import {z} from "zod";

export const CreateUserSchema: Schemas = {
    body: z.object({
        name: z.string().max(255).min(1).trim(),
        email: z.email().max(255).min(1).trim(),
        avatar: z.file().max(2 * 1024 * 1024).mime(["image/png", "image/jpeg"]).optional(),
        phone: z.string().max(20).min(1).trim().optional(),
        is_active: z.stringbool(),
        role: z.enum(["Admin", "User"]),
    }),
};

export const GetUserSchema: Schemas = {
    param: z.object({
        id: z.uuidv4(),
    }),
};

export const UpdateUserSchema: Schemas = {
    body: z.object({
        name: z.string().max(255).min(1).trim(),
        email: z.email().max(255).min(1).trim(),
        password: z.string().max(255).min(6).trim().optional(),
        confirm_password: z.string().max(255).min(6).trim().optional(),
        avatar: z.file().max(2 * 1024 * 1024).mime(["image/png", "image/jpeg"]).optional(),
        phone: z.string().max(20).min(1).trim().optional(),
        is_active: z.stringbool(),
        role: z.enum(["Admin", "User"]),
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
    param: z.object({
        id: z.uuidv4(),
    }),
};

export const SearchUserSchema: Schemas = {
    query: z.object({
        search: z.string().min(1).optional(),
        is_active: z.stringbool().optional(),
        role: z.enum(["Admin", "User"]).optional(),
        order_by: z.enum(["name", "email", "created_at"]).default("created_at"),
        order_direction: z.enum(["asc", "desc"]).default("desc"),
        page: z.coerce.number().default(1),
        per_page: z.coerce.number().default(10),
    }),
};