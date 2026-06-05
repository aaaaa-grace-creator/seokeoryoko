import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-server";
import { getPrisma } from "@/lib/db";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "관리자만 답변을 등록할 수 있습니다." },
        { status: 403 }
      );
    }

    const params = await context.params;
    const inquiryId = Number(params.id);
    if (!Number.isInteger(inquiryId) || inquiryId <= 0) {
      return NextResponse.json({ error: "유효하지 않은 문의입니다." }, { status: 400 });
    }

    const body = (await request.json()) as { content?: string };
    const content = body.content?.trim() ?? "";
    if (!content) {
      return NextResponse.json({ error: "답변 내용을 입력해 주세요." }, { status: 400 });
    }

    const prisma = getPrisma();
    const inquiry = await prisma.inquiry.findUnique({
      where: { id: inquiryId },
      select: { id: true },
    });

    if (!inquiry) {
      return NextResponse.json({ error: "문의를 찾을 수 없습니다." }, { status: 404 });
    }

    const reply = await prisma.inquiryReply.create({
      data: {
        inquiryId,
        content,
        adminId: admin.id,
      },
      include: {
        admin: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json(
      {
        reply: {
          id: reply.id,
          content: reply.content,
          createdAt: reply.createdAt,
          adminName: reply.admin.name,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/qna/inquiries/[id]/replies]", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
