import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-server";
import { getPrisma } from "@/lib/db";
import type { UserRole } from "@/lib/roles";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const GUEST_ANONYMOUS_NAME = "익명";

async function getRawId(context: RouteContext): Promise<string> {
  const params = await context.params;
  return params.id;
}

function mapComment(c: {
  id: number;
  content: string;
  createdAt: Date;
  guestName: string | null;
  user: {
    id: number;
    name: string;
    profileImage: string | null;
    role: UserRole;
  } | null;
}) {
  if (c.user) {
    return {
      id: c.id,
      content: c.content,
      createdAt: c.createdAt,
      author: {
        id: c.user.id,
        name: c.user.name,
        profileImage: c.user.profileImage,
        role: c.user.role,
      },
      isGuest: false,
    };
  }

  return {
    id: c.id,
    content: c.content,
    createdAt: c.createdAt,
    author: {
      id: 0,
      name: GUEST_ANONYMOUS_NAME,
      profileImage: null,
      role: null,
    },
    isGuest: true,
  };
}

export async function GET(_: Request, context: RouteContext) {
  try {
    const placeId = `board:${await getRawId(context)}`;
    const prisma = getPrisma();

    const comments = await prisma.comment.findMany({
      where: { placeId },
      orderBy: { createdAt: "asc" },
      include: {
        user: { select: { id: true, name: true, profileImage: true, role: true } },
      },
    });

    return NextResponse.json(
      { comments: comments.map(mapComment) },
      { status: 200 }
    );
  } catch (error) {
    console.error("[GET /api/board/posts/[id]/comments]", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const rawId = await getRawId(context);
    const postId = Number(rawId);
    const placeId = `board:${rawId}`;

    const body = (await request.json()) as { content?: string };
    const content = body.content?.trim() ?? "";
    if (!content) {
      return NextResponse.json({ error: "댓글 내용을 입력해 주세요." }, { status: 400 });
    }

    const prisma = getPrisma();

    if (Number.isInteger(postId) && postId > 0) {
      const exists = await prisma.boardPost.findUnique({
        where: { id: postId },
        select: { id: true },
      });
      if (!exists) {
        return NextResponse.json(
          { error: "게시글을 찾을 수 없습니다." },
          { status: 404 }
        );
      }
    }

    const sessionUser = await getSessionUser();

    if (sessionUser) {
      const comment = await prisma.comment.create({
        data: { content, userId: sessionUser.id, placeId },
        include: {
          user: { select: { id: true, name: true, profileImage: true, role: true } },
        },
      });

      return NextResponse.json({ comment: mapComment(comment) }, { status: 201 });
    }

    const comment = await prisma.comment.create({
      data: { content, guestName: GUEST_ANONYMOUS_NAME, placeId },
      include: {
        user: { select: { id: true, name: true, profileImage: true, role: true } },
      },
    });

    return NextResponse.json({ comment: mapComment(comment) }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/board/posts/[id]/comments]", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
