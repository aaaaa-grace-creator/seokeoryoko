import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/auth-server";
import { getPrisma } from "@/lib/db";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const admin = await requireSuperAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "최고 관리자만 상단 고정할 수 있습니다." },
        { status: 403 }
      );
    }

    const params = await context.params;
    const postId = Number(params.id);
    if (!Number.isInteger(postId) || postId <= 0) {
      return NextResponse.json({ error: "유효하지 않은 게시글입니다." }, { status: 400 });
    }

    const body = (await request.json()) as { pinned?: boolean };
    if (typeof body.pinned !== "boolean") {
      return NextResponse.json(
        { error: "pinned 값(true/false)이 필요합니다." },
        { status: 400 }
      );
    }

    const prisma = getPrisma();
    const existing = await prisma.boardPost.findUnique({
      where: { id: postId },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "게시글을 찾을 수 없습니다." }, { status: 404 });
    }

    const updated = await prisma.boardPost.update({
      where: { id: postId },
      data: {
        isPinned: body.pinned,
        pinnedAt: body.pinned ? new Date() : null,
      },
      select: {
        id: true,
        isPinned: true,
        pinnedAt: true,
      },
    });

    return NextResponse.json(
      {
        post: {
          id: updated.id,
          isPinned: updated.isPinned,
          pinnedAt: updated.pinnedAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[PATCH /api/board/posts/[id]/pin]", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
