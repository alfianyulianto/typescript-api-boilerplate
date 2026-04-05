import {limiter} from "../../../infrastructure/ratelimit/ratelimiter";

export const checkEmailLimiter = limiter(30, "check availability email");

export const registerLimiter = limiter(5, "register");

export const loginLimiter = limiter(10, "login");