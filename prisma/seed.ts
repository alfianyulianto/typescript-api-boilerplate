import {prisma} from "../src/infrastructure/database/prisma/client";
import bcrypt from "bcrypt";
import {v4 as uuid} from "uuid";


async function main() {
    const password = await bcrypt.hash("superadmin@mail.com", 10);
    await prisma.user.upsert({
        where: {
            email: "superadmin@mail.com",
        },
        update: {
            updated_at: new Date(),
        },
        create: {
            id: uuid(),
            name: "Super Admin",
            email: "superadmin@mail.com",
            password: password,
            role: "SuperAdmin",
        },
    });

}

main().catch((err) => {
    console.log(err);
    process.exit(1);
}).finally(async () => {
    await prisma.$disconnect();
    process.exit(0);
});