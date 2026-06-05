import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-server";
import { getPrisma } from "@/lib/db";
import type { UserRole } from "@/lib/roles";

export const dynamic = "force-dynamic";

const likeKey = (postId: number) => `board:${postId}`;

export async function GET() {
  try {
    const sessionUser = await getSessionUser();
    const userId = sessionUser?.id ?? null;
    const currentUserRole: UserRole | null = sessionUser?.role ?? null;
    const prisma = getPrisma();

    const posts = await prisma.boardPost.findMany({
      orderBy: [
        { isPinned: "desc" },
        { pinnedAt: "desc" },
        { createdAt: "desc" },
      ],
      include: {
        author: { select: { id: true, name: true, profileImage: true, role: true } },
      },
    });

    const placeIds = posts.map((p) => likeKey(p.id));

    const [likeGroups, commentGroups, myLikes] = await Promise.all([
      placeIds.length
        ? prisma.like.groupBy({
            by: ["placeId"],
            where: { placeId: { in: placeIds } },
            _count: { _all: true },
          })
        : Promise.resolve([] as { placeId: string; _count: { _all: number } }[]),
      placeIds.length
        ? prisma.comment.groupBy({
            by: ["placeId"],
            where: { placeId: { in: placeIds } },
            _count: { _all: true },
          })
        : Promise.resolve([] as { placeId: string; _count: { _all: number } }[]),
      userId && placeIds.length
        ? prisma.like.findMany({
            where: { userId, placeId: { in: placeIds } },
            select: { placeId: true },
          })
        : Promise.resolve([] as { placeId: string }[]),
    ]);

    const likeCountMap = new Map(likeGroups.map((g) => [g.placeId, g._count._all]));
    const commentCountMap = new Map(
      commentGroups.map((g) => [g.placeId, g._count._all])
    );
    const likedSet = new Set(myLikes.map((l) => l.placeId));

    const result = posts.map((p) => {
      const key = likeKey(p.id);
      return {
        id: p.id,
        title: p.title,
        content: p.content,
        createdAt: p.createdAt,
        isPinned: p.isPinned,
        pinnedAt: p.pinnedAt,
        author: {
          id: p.author.id,
          name: p.author.name,
          profileImage: p.author.profileImage,
          role: p.author.role,
        },
        likeCount: likeCountMap.get(key) ?? 0,
        commentCount: commentCountMap.get(key) ?? 0,
        isLiked: likedSet.has(key),
      };
    });

    return NextResponse.json(
      { posts: result, currentUserId: userId, currentUserRole },
      { status: 200 }
    );
  } catch (error) {
    console.error("[GET /api/board/posts]", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const sessionUser = await getSessionUser();
    const userId = sessionUser?.id;
    if (!userId) {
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
    const post = await prisma.boardPost.create({
      data: { title, content, authorId: userId },
      include: {
        author: { select: { id: true, name: true, profileImage: true, role: true } },
      },
    });

    return NextResponse.json(
      {
        post: {
          id: post.id,
          title: post.title,
          content: post.content,
          createdAt: post.createdAt,
          isPinned: false,
          pinnedAt: null,
          author: {
            id: post.author.id,
            name: post.author.name,
            profileImage: post.author.profileImage,
            role: post.author.role,
          },
          likeCount: 0,
          commentCount: 0,
          isLiked: false,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/board/posts]", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
