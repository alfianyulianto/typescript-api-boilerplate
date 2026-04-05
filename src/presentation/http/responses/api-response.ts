import type {Response} from "express";
import type {Pagination} from "../../../application/dtos/page.dto";

export class ApiResponse<T> {

    private static send<T>(
        res: Response,
        statusCode: number,
        message: string,
        data?: T,
        errors?: any,
        pagination?: Pagination,
    ) {
        const body: any = {message};

        if (data !== null && data !== undefined) {
            body.data = data;
        }

        if (errors !== null && errors !== undefined) {
            body.errors = errors;
        }

        if (pagination !== null && pagination !== undefined) {
            body.pagination = pagination;
        }

        return res.status(statusCode).json(body);
    };

    static success<T>(res: Response, data: T, message: string = "Success", statusCode: number = 200) {
        return ApiResponse.send(res, statusCode, message, data);
    }

    static created<T>(res: Response, data: T, message: string = "Created", statusCode: number = 201) {
        return ApiResponse.send(res, statusCode, message, data);
    }

    static error<T>(res: Response, message: string = "Error", errors?: any, statusCode: number = 400) {
        return ApiResponse.send(res, statusCode, message, null, errors);
    }

    static paginated<T>(res: Response, data: T, pagination: Pagination, message: string = "Success", statusCode: number = 200) {
        return ApiResponse.send(res, statusCode, message, data, null, pagination);
    };
}