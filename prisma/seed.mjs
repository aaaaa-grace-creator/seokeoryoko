/**
 * 최고 관리자 계정 시드 (keh8226@gmail.com)
 * 실행: npm run prisma:seed
 */
import { config } from "dotenv";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, "../.env") });

const SUPER_ADMIN_EMAIL = "keh8226@gmail.com";
const SUPER_ADMIN_PASSWORD = "!@keh8226";
const SUPER_ADMIN_NAME = "최고관리자";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const hashedPassword = await bcrypt.hash(SUPER_ADMIN_PASSWORD, 12);

  await prisma.user.upsert({
    where: { email: SUPER_ADMIN_EMAIL },
    create: {
      email: SUPER_ADMIN_EMAIL,
      password: hashedPassword,
      name: SUPER_ADMIN_NAME,
      role: "SUPER_ADMIN",
    },
    update: {
      password: hashedPassword,
      role: "SUPER_ADMIN",
    },
  });

  await prisma.user.updateMany({
    where: {
      role: "SUPER_ADMIN",
      NOT: { email: { equals: SUPER_ADMIN_EMAIL, mode: "insensitive" } },
    },
    data: { role: "USER" },
  });

  console.log(`Super admin ready: ${SUPER_ADMIN_EMAIL}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
