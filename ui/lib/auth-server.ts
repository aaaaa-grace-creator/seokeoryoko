import { cookies } from "next/headers";
import { getPrisma } from "@/lib/db";
import { isAdminRole, type UserRole } from "@/lib/roles";
import { isSuperAdminEmail } from "@/lib/super-admin";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";

function resolveRole(email: string, dbRole: string): UserRole {
  if (isSuperAdminEmail(email)) return "SUPER_ADMIN";
  return dbRole as UserRole;
}

export type SessionUser = {
  id: number;
  email: string;
  name: string;
  bio: string | null;
  profileImage: string | null;
  role: UserRole;
  createdAt: Date;
};

const USER_SELECT = {
  id: true,
  email: true,
  name: true,
  bio: true,
  profileImage: true,
  role: true,
  createdAt: true,
} as const;

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const userId = verifySessionToken(token);
  if (!userId) return null;

  const prisma = getPrisma();

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: USER_SELECT,
    });

    if (!user) return null;

    return {
      ...user,
      role: resolveRole(user.email, user.role),
    };
  } catch {
    const fallback = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        profileImage: true,
        createdAt: true,
      },
    });
    if (!fallback) return null;
    return {
      ...fallback,
      bio: null,
      role: resolveRole(fallback.email, "USER"),
    };
  }
}

export async function requireSessionUser(): Promise<SessionUser | null> {
  return getSessionUser();
}

export async function requireSuperAdmin(): Promise<SessionUser | null> {
  const user = await getSessionUser();
  if (!user || user.role !== "SUPER_ADMIN" || !isSuperAdminEmail(user.email)) {
    return null;
  }
  return user;
}

export async function requireAdmin(): Promise<SessionUser | null> {
  const user = await getSessionUser();
  if (!user || !isAdminRole(user.role)) {
    return null;
  }
  return user;
}
