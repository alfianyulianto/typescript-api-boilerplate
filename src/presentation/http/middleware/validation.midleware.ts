import type {NextFunction, Request, Response} from "express";
import {ZodError, type ZodType} from "zod";
import {logger} from "../../../infrastructure/logger/winston.logger";
import * as z from "zod/v4/core";

export type Schemas = {
    body?: ZodType,
    param?: ZodType,
    query?: ZodType
}
export const validate = (schemas: Schemas) => (req: Request, res: Response, next: NextFunction) => {
    try {
        req.validated = {
            body: schemas.body?.parse(req.body),
            params: schemas.param?.parse(req.params),
            query: schemas.query?.parse(req.query),
        };

        next();
    } catch (err) {
        if (err instanceof ZodError) {
            logger.warn("Validation Error", {
                reason: err.issues,
                action: "validation error",
            });
            console.log(err.issues);
            return res.status(400).send({
                message: "Validation error",
                errors: err.issues.reduce((acc: Record<string, string[]>, e: z.$ZodIssueBase): Record<string, string[]> => {
                    if (e.path.length > 0) {
                        const field = String(e.path[0]);
                        if (!acc[field]) acc[field] = [];
                        acc[field].push(e.message);
                    } else {
                        if (!acc["_global"]) acc["_global"] = [];
                        acc["_global"].push(e.message);
                    }

                    return acc;
                }, {}),
            });
        }
        next(err);
    }
};