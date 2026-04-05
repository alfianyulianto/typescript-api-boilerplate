import express, {type Application, type Express, type NextFunction, type Request, type Response} from "express";
import {publicRouter} from "../../presentation/http/routes/public.route";
import {authRouter} from "../../presentation/http/routes/auth.route";
import {NotFoundError} from "../../shared/errors/app.error";
import {errorHandler} from "../../presentation/http/middleware/error.middleware";

export const createApp = (): Application => {
    const app: Express = express();
    app.use(express.json());

    app.use(express.urlencoded({extended: true}));

    app.use("/uploads", express.static("./uploads"));

    app.use(publicRouter);

    app.use(authRouter);

    app.all("/{*path}", (req: Request, res: Response, next: NextFunction) => {
        throw new NotFoundError(`Cannot ${req.method} ${req.path}`);
    });

    app.use(errorHandler);

    return app;
};