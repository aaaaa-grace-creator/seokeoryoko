import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { config } from "dotenv";
import { resolve } from "path";

// Next 서버 기동 시 .env를 먼저 로드 (DATABASE_URL 타입·경로 안정화)
config({ path: resolve(process.cwd(), ".env.local") });
config({ path: resolve(process.cwd(), ".env") });
config({ path: resolve(process.cwd(), "../.env.local") });
config({ path: resolve(process.cwd(), "../.env") });

function getDatabaseUrl(): string {
  const raw = process.env.DATABASE_URL;
  const url =
    typeof raw === "string"
      ? raw.trim().replace(/^["']|["']$/g, "")
      : "";
  if (!url) {
    throw new Error("DATABASE_URL 환경 변수가 설정되지 않았습니다.");
  }
  return url;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export function getPrisma(): PrismaClient {
  if (globalForPrisma.prisma) {
    return globalForPrisma.prisma;
  }

  const adapter = new PrismaPg(getDatabaseUrl());
  const client = new PrismaClient({ adapter });

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
  }

  return client;
}
