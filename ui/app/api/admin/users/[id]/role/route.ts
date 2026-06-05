import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/auth-server";
import { getPrisma } from "@/lib/db";
import type { UserRole } from "@/lib/roles";
import { isSuperAdminEmail } from "@/lib/super-admin";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const ASSIGNABLE_ROLES: UserRole[] = ["USER", "ADMIN"];

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const admin = await requireSuperAdmin();
    if (!admin) {
      return NextResponse.json({ error: "접근 권한이 없습니다." }, { status: 403 });
    }

    const params = await context.params;
    const targetId = Number(params.id);
    if (!Number.isInteger(targetId) || targetId <= 0) {
      return NextResponse.json({ error: "유효하지 않은 사용자입니다." }, { status: 400 });
    }

    const body = (await request.json()) as { role?: string };
    const role = body.role as UserRole;

    const prisma = getPrisma();
    const target = await prisma.user.findUnique({
      where: { id: targetId },
      select: { id: true, email: true, role: true },
    });

    if (!target) {
      return NextResponse.json({ error: "사용자를 찾을 수 없습니다." }, { status: 404 });
    }

    if (isSuperAdminEmail(target.email)) {
      return NextResponse.json(
        { error: "최고 관리자 계정의 역할은 변경할 수 없습니다." },
        { status: 400 }
      );
    }

    if (role === "SUPER_ADMIN") {
      return NextResponse.json(
        { error: "최고 관리자는 지정된 계정만 사용할 수 있습니다." },
        { status: 403 }
      );
    }

    if (!role || !ASSIGNABLE_ROLES.includes(role)) {
      return NextResponse.json({ error: "유효하지 않은 역할입니다." }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id: targetId },
      data: { role },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        user: {
          id: updated.id,
          email: updated.email,
          name: updated.name,
          role: updated.role as UserRole,
          createdAt: updated.createdAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[PATCH /api/admin/users/[id]/role]", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
