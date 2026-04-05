import * as crypto from "node:crypto";
import path from "node:path";
import * as fs from "node:fs";
import {logger} from "../logger/winston.logger";

const generateKeyPair = () => {
    const {privateKey, publicKey} = crypto.generateKeyPairSync("rsa", {
        modulusLength: 2048,
        publicKeyEncoding: {
            type: "spki",
            format: "pem",
        },
        privateKeyEncoding: {
            type: "pkcs8",
            format: "pem",
        },
    });

    const keysDir = path.join(process.cwd(), "keys");

    if (!fs.existsSync(keysDir)) {
        fs.mkdirSync(keysDir, {recursive: true});
    }
    fs.writeFileSync(path.join(keysDir, "private.key"), privateKey);
    fs.writeFileSync(path.join(keysDir, "public.key"), publicKey);

    logger.info("Key generated successfully");
};

generateKeyPair();