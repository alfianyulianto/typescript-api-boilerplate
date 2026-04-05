import "reflect-metadata";
import "./container";
import {createApp} from "./infrastructure/express/app";
import {connectionDatabase} from "./infrastructure/database/prisma/client";
import {config} from "./config/env";


const boostrap = async (): Promise<void> => {
    await connectionDatabase();

    const app = createApp();
    const url = new URL(config.APP_BASE_URL);
    app.listen(config.APP_PORT, url.hostname, () => {
        console.log(`\n 🚀  Server running on ${config.APP_BASE_URL}:${config.APP_PORT}\n\n`);
    });
};

boostrap();