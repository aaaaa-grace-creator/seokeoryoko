import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-server";
import { getPrisma } from "@/lib/db";
import { isAdminRole } from "@/lib/roles";

export const dynamic = "force-dynamic";

const GUEST_ANONYMOUS_NAME = "익명";

function mapInquiry(
  item: {
    id: number;
    content: string;
    createdAt: Date;
    guestName: string | null;
    contactEmail: string | null;
    userId: number | null;
    user: { id: number; name: string } | null;
    replies: {
      id: number;
      content: string;
      createdAt: Date;
      admin: { name: string };
    }[];
  },
  options: { showContactEmail: boolean; viewerUserId?: number }
) {
  return {
    id: item.id,
    content: item.content,
    createdAt: item.createdAt,
    authorName: item.user?.name ?? item.guestName ?? GUEST_ANONYMOUS_NAME,
    contactEmail: options.showContactEmail ? item.contactEmail : null,
    isMine: options.viewerUserId != null && item.userId === options.viewerUserId,
    replies: item.replies.map((reply) => ({
      id: reply.id,
      content: reply.content,
      createdAt: reply.createdAt,
      adminName: reply.admin.name,
    })),
  };
}

export async function GET() {
  try {
    const sessionUser = await getSessionUser();
    const prisma = getPrisma();

    const include = {
      user: { select: { id: true, name: true } },
      replies: {
        orderBy: { createdAt: "asc" as const },
        include: {
          admin: { select: { id: true, name: true } },
        },
      },
    };

    if (!sessionUser) {
      const inquiries = await prisma.inquiry.findMany({
        where: { userId: null },
        orderBy: { createdAt: "desc" },
        include,
      });

      return NextResponse.json(
        {
          inquiries: inquiries.map((item) =>
            mapInquiry(item, { showContactEmail: false })
          ),
          canReply: false,
          scope: "guest_public",
        },
        { status: 200 }
      );
    }

    const isAdmin = isAdminRole(sessionUser.role);
    const inquiries = await prisma.inquiry.findMany({
      where: isAdmin ? undefined : { userId: sessionUser.id },
      orderBy: { createdAt: "desc" },
      include,
    });

    return NextResponse.json(
      {
        inquiries: inquiries.map((item) =>
          mapInquiry(item, {
            showContactEmail: isAdmin,
            viewerUserId: sessionUser.id,
          })
        ),
        canReply: isAdmin,
        scope: isAdmin ? "all" : "mine",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[GET /api/qna/inquiries]", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const sessionUser = await getSessionUser();
    const body = (await request.json()) as { content?: string };

    const content = body.content?.trim() ?? "";
    if (!content) {
      return NextResponse.json({ error: "문의 내용을 입력해 주세요." }, { status: 400 });
    }

    const prisma = getPrisma();

    const created = await prisma.inquiry.create({
      data: sessionUser
        ? {
            content,
            userId: sessionUser.id,
          }
        : {
            content,
            guestName: GUEST_ANONYMOUS_NAME,
            contactEmail: null,
          },
      include: {
        user: { select: { id: true, name: true } },
        replies: {
          orderBy: { createdAt: "asc" as const },
          include: {
            admin: { select: { id: true, name: true } },
          },
        },
      },
    });

    return NextResponse.json(
      {
        inquiry: mapInquiry(created, {
          showContactEmail: false,
          viewerUserId: sessionUser?.id,
        }),
        message: "문의가 등록되었습니다.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/qna/inquiries]", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
