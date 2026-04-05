export class AppError extends Error {

    constructor(public message: string = "An unexpected error occurred, please try again later", public statusCode: number = 500) {
        super(message);
    }
}

export class UnauthorizedError extends AppError {

    constructor(public message: string = "Unauthorized - Token invalid or missing", public statusCode: number = 401) {
        super(message, statusCode);
    }
}

export class ForbiddenError extends AppError {

    constructor(public message: string = "Forbidden - You don't have permission to access this resource", public statusCode: number = 403) {
        super(message, statusCode);
    }
}

export class NotFoundError extends AppError {

    constructor(public message: string = "Failed to find data", public statusCode: number = 404) {
        super(message, statusCode);
    }
}

export class BusinessLogicError extends AppError {

    constructor(public message: string, public statusCode: number = 422) {
        super(message, statusCode);
    }
}

export class RateLimitError extends AppError {

    constructor(public message: string = "To many requests", public statusCode: number = 429) {
        super(message, statusCode);
    }
}