import type {JWTPayload} from "../../application/ports/auth-service.interface";

declare global {
    namespace Express {
        interface Request {
            user?: JWTPayload;
            avatar?: string;
            validated?: {
                body?: any;
                params?: any;
                query?: any;
            };
        }
    }
}