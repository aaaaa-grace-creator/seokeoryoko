import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/auth-server";
import { getPrisma } from "@/lib/db";
import type { UserRole } from "@/lib/roles";
import { ROLE_LABELS } from "@/lib/roles";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const admin = await requireSuperAdmin();
    if (!admin) {
      return NextResponse.json({ error: "접근 권한이 없습니다." }, { status: 403 });
    }

    const prisma = getPrisma();
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    const result = users.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role as UserRole,
      roleLabel: ROLE_LABELS[u.role as UserRole],
      createdAt: u.createdAt,
    }));

    return NextResponse.json({ users: result }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/admin/users]", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
