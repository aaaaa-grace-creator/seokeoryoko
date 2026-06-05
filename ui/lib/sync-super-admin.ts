import { getPrisma } from "@/lib/db";
import { isSuperAdminEmail, SUPER_ADMIN_EMAIL } from "@/lib/super-admin";

/** 지정 이메일만 SUPER_ADMIN, 그 외 SUPER_ADMIN 계정은 USER로 강등 */
export async function syncSuperAdminRoles(userId: number, email: string) {
  const prisma = getPrisma();

  if (isSuperAdminEmail(email)) {
    await prisma.user.update({
      where: { id: userId },
      data: { role: "SUPER_ADMIN" },
    });
  } else {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });
    if (user?.role === "SUPER_ADMIN") {
      await prisma.user.update({
        where: { id: userId },
        data: { role: "USER" },
      });
    }
  }

  await prisma.user.updateMany({
    where: {
      role: "SUPER_ADMIN",
      NOT: { email: { equals: SUPER_ADMIN_EMAIL, mode: "insensitive" } },
    },
    data: { role: "USER" },
  });
}
