import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/auth-server";
import { getPrisma } from "@/lib/db";
import { isSuperAdminEmail } from "@/lib/super-admin";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(_: Request, context: RouteContext) {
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

    if (targetId === admin.id) {
      return NextResponse.json(
        { error: "본인 계정은 삭제할 수 없습니다." },
        { status: 400 }
      );
    }

    const prisma = getPrisma();
    const target = await prisma.user.findUnique({
      where: { id: targetId },
      select: { id: true, email: true, name: true },
    });

    if (!target) {
      return NextResponse.json({ error: "사용자를 찾을 수 없습니다." }, { status: 404 });
    }

    if (isSuperAdminEmail(target.email)) {
      return NextResponse.json(
        { error: "최고 관리자 계정은 삭제할 수 없습니다." },
        { status: 400 }
      );
    }

    await prisma.user.delete({ where: { id: targetId } });

    return NextResponse.json(
      { message: "회원이 삭제되었습니다.", id: targetId },
      { status: 200 }
    );
  } catch (error) {
    console.error("[DELETE /api/admin/users/[id]]", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
