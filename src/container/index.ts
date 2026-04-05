import {container, instanceCachingFactory} from "tsyringe";
import {PrismaUserRepository} from "../infrastructure/database/repositories/prisma-user.repository";
import type {UserRepository} from "../domain/repositories/user.repository";
import {LoginUseCase} from "../application/usecases/auth/login.usecase";
import {JwtService} from "../infrastructure/auth/jwt.service";
import {CurrentUseCase} from "../application/usecases/account/current.usecase";
import {RefreshTokenUseCase} from "../application/usecases/auth/refresh-token.usecase";
import {LogoutUseCase} from "../application/usecases/account/logout.usecas";
import {UpdateProfileUseCase} from "../application/usecases/account/update-profile-use.case";
import {RegisterUseCase} from "../application/usecases/auth/register.usecase";
import {RequestResetPasswordUseCase} from "../application/usecases/auth/request-reset-password.usecase";
import {ResetPasswordUseCase} from "../application/usecases/auth/reset-password.usecase";
import {UpdatePasswordUseCase} from "../application/usecases/account/update-password.usecase";
import {CreateUserUseCase} from "../application/usecases/user/create-user.usecase";
import {UpdateUserUseCase} from "../application/usecases/user/update-user.usecase";
import {GetUserUseCase} from "../application/usecases/user/get-user.usecase";
import {DeleteUserUseCase} from "../application/usecases/user/delete-user.usecase";
import {SearchUserUseCase} from "../application/usecases/user/search-user.usecase";
import {prisma} from "../infrastructure/database/prisma/client";
import {UnitOfWork} from "../infrastructure/database/prisma/unit-of-work";
import {smtpTransporter} from "../infrastructure/email/smtp.transporter";
import {NodeMailerEmailService} from "../infrastructure/email/nodemailer.service";
import type {EmailService} from "../application/ports/email-service.interface";

container.register("PrismaClient", {
    useFactory: instanceCachingFactory(prisma),
});

container.register("Transporter", {
    useFactory: instanceCachingFactory(smtpTransporter),
});

container.registerSingleton<EmailService>("EmailService", NodeMailerEmailService);

container.registerSingleton<UserRepository>("UserRepository", PrismaUserRepository);

container.registerSingleton("JwtService", JwtService);

container.registerSingleton("UnitOfWork", UnitOfWork);

container.registerSingleton("CurrentUseCase", CurrentUseCase);
container.registerSingleton("UpdateProfileUseCase", UpdateProfileUseCase);
container.registerSingleton("UpdatePasswordUseCase", UpdatePasswordUseCase);
container.registerSingleton("LogoutUseCase", LogoutUseCase);

container.registerSingleton("LoginUseCase", LoginUseCase);
container.registerSingleton("RefreshTokenUseCase", RefreshTokenUseCase);
container.registerSingleton("RegisterUseCase", RegisterUseCase);
container.registerSingleton("RequestResetPasswordUseCase", RequestResetPasswordUseCase);
container.registerSingleton("ResetPasswordUseCase", ResetPasswordUseCase);


container.registerSingleton("CreateUserUseCase", CreateUserUseCase);
container.registerSingleton("GetUserUseCase", GetUserUseCase);
container.registerSingleton("UpdateUserUseCase", UpdateUserUseCase);
container.registerSingleton("DeleteUserUseCase", DeleteUserUseCase);
container.registerSingleton("SearchUserUseCase", SearchUserUseCase);
