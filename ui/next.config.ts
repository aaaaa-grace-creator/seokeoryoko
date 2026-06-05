import type { NextConfig } from "next";
import { resolve } from "path";

const nextConfig: NextConfig = {
  // 모노레포: lockfile 경고 방지 (ui/public 정적 파일 경로 유지)
  outputFileTracingRoot: resolve(__dirname, ".."),
  // Prisma/pg는 번들링하지 않음 (로그인·회원가입 API 오류 방지)
  serverExternalPackages: [
    "@prisma/client",
    "@prisma/adapter-pg",
    "@prisma/driver-adapter-utils",
    "pg",
    "bcryptjs",
  ],
  webpack: (config, { isServer }) => {
    if (isServer) {
      const prismaExternals = [
        "pg",
        "bcryptjs",
        "@prisma/client",
        "@prisma/adapter-pg",
      ];
      const prev = config.externals;
      if (Array.isArray(prev)) {
        config.externals = [...prev, ...prismaExternals];
      } else if (typeof prev === "function") {
        config.externals = async (
          data: { request?: string },
          callback: (err?: Error | null, result?: string) => void
        ) => {
          if (
            data.request &&
            prismaExternals.some((pkg) => data.request === pkg || data.request?.startsWith(`${pkg}/`))
          ) {
            return callback(null, `commonjs ${data.request}`);
          }
          return prev(data, callback);
        };
      } else {
        config.externals = prismaExternals;
      }
    }
    return config;
  },
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "i.pinimg.com",
      },
    ],
  },
};

export default nextConfig;
