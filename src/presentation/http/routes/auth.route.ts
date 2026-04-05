import express, {type Router} from "express";
import {authMiddleware} from "../middleware/auth.middleware";
import {createUpload} from "../middleware/upload.middleware";
import {container} from "tsyringe";
import multer, {type Multer} from "multer";
import {AccountController} from "../controllers/account.controller";
import {validate} from "../middleware/validation.midleware";
import {UpdatePasswordSchema, UpdateProfileSchema} from "../../validators/account.validator";
import {CreateUserSchema, GetUserSchema, SearchUserSchema, UpdateUserSchema} from "../../validators/user.validator";
import {UserController} from "../controllers/user.controller";
import {authorization} from "../middleware/authorization.middleware";

export const authRouter: Router = express.Router();
authRouter.use(authMiddleware);

const userUpload: Multer = createUpload("user");


/* Account */
const accountController = container.resolve(AccountController);

authRouter.get("/api/auth/current", accountController.current.bind(accountController));
authRouter.post("/api/auth/logout", accountController.logout.bind(accountController));
authRouter.patch("/api/auth/current", userUpload.single("avatar"), validate(UpdateProfileSchema), accountController.update.bind(accountController));
authRouter.patch("/api/auth/update-password", multer().none(), validate(UpdatePasswordSchema), accountController.updatePassword.bind(accountController));


/* User */

authRouter.use(authorization(["SuperAdmin", "Admin"])); // Only admin can manage users
const userController = container.resolve(UserController);

authRouter.post("/api/users", userUpload.single("avatar"), validate(CreateUserSchema), userController.create.bind(userController));
authRouter.get("/api/users/:id", validate(GetUserSchema), userController.get.bind(userController));
authRouter.patch("/api/users/:id", userUpload.single("avatar"), validate(UpdateUserSchema), userController.update.bind(userController));
authRouter.delete("/api/users/:id", validate(GetUserSchema), userController.delete.bind(userController));
authRouter.get("/api/users", validate(SearchUserSchema), userController.search.bind(userController));
