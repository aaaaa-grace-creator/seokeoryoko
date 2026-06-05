import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-server";
import { getPrisma } from "@/lib/db";
import { canDeleteAnyBoardPost, canEditBoardPost } from "@/lib/roles";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function getPostId(context: RouteContext): Promise<number> {
  const params = await context.params;
  return Number(params.id);
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const postId = await getPostId(context);
    if (!Number.isInteger(postId) || postId <= 0) {
      return NextResponse.json({ error: "유효하지 않은 게시글입니다." }, { status: 400 });
    }

    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const body = (await request.json()) as { title?: string; content?: string };
    const title = body.title?.trim() ?? "";
    const content = body.content?.trim() ?? "";

    if (!title || !content) {
      return NextResponse.json(
        { error: "제목과 내용을 모두 입력해 주세요." },
        { status: 400 }
      );
    }

    const prisma = getPrisma();
    const post = await prisma.boardPost.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });

    if (!post) {
      return NextResponse.json({ error: "게시글을 찾을 수 없습니다." }, { status: 404 });
    }

    if (!canEditBoardPost(sessionUser.role, post.authorId, sessionUser.id)) {
      return NextResponse.json({ error: "수정 권한이 없습니다." }, { status: 403 });
    }

    const updated = await prisma.boardPost.update({
      where: { id: postId },
      data: { title, content },
      include: {
        author: { select: { id: true, name: true, profileImage: true, role: true } },
      },
    });

    return NextResponse.json(
      {
        post: {
          id: updated.id,
          title: updated.title,
          content: updated.content,
          createdAt: updated.createdAt,
          author: {
            id: updated.author.id,
            name: updated.author.name,
            profileImage: updated.author.profileImage,
            role: updated.author.role,
          },
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[PATCH /api/board/posts/[id]]", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function DELETE(_: Request, context: RouteContext) {
  try {
    const postId = await getPostId(context);
    if (!Number.isInteger(postId) || postId <= 0) {
      return NextResponse.json({ error: "유효하지 않은 게시글입니다." }, { status: 400 });
    }

    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const prisma = getPrisma();
    const post = await prisma.boardPost.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });

    if (!post) {
      return NextResponse.json({ error: "게시글을 찾을 수 없습니다." }, { status: 404 });
    }

    const isOwner = post.authorId === sessionUser.id;
    const isAdmin = canDeleteAnyBoardPost(sessionUser.role);

    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: "삭제 권한이 없습니다." }, { status: 403 });
    }

    const placeId = `board:${postId}`;
    await prisma.$transaction([
      prisma.comment.deleteMany({ where: { placeId } }),
      prisma.like.deleteMany({ where: { placeId } }),
      prisma.boardPost.delete({ where: { id: postId } }),
    ]);

    return NextResponse.json({ message: "삭제되었습니다." }, { status: 200 });
  } catch (error) {
    console.error("[DELETE /api/board/posts/[id]]", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
