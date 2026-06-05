import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";

export const dynamic = "force-dynamic";

async function getSessionUserId(): Promise<number | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

/** 여러 여행지 좋아요를 한 번에 조회 (메인 그리드용) */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const raw = searchParams.get("ids") ?? "";
    const placeIds = raw
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean)
      .slice(0, 50);

    if (placeIds.length === 0) {
      return NextResponse.json(
        { items: {}, isAuthed: false },
        { status: 200 }
      );
    }

    const userId = await getSessionUserId();
    const prisma = getPrisma();

    const [likeGroups, myLikes] = await Promise.all([
      prisma.like.groupBy({
        by: ["placeId"],
        where: { placeId: { in: placeIds } },
        _count: { _all: true },
      }),
      userId
        ? prisma.like.findMany({
            where: { userId, placeId: { in: placeIds } },
            select: { placeId: true },
          })
        : Promise.resolve([] as { placeId: string }[]),
    ]);

    const countMap = new Map(
      likeGroups.map((g) => [g.placeId, g._count._all])
    );
    const likedSet = new Set(myLikes.map((l) => l.placeId));

    const items: Record<string, { count: number; isLiked: boolean }> = {};
    for (const id of placeIds) {
      items[id] = {
        count: countMap.get(id) ?? 0,
        isLiked: likedSet.has(id),
      };
    }

    const headers: HeadersInit = userId
      ? { "Cache-Control": "private, no-store" }
      : {
          "Cache-Control":
            "public, s-maxage=30, stale-while-revalidate=120",
        };

    return NextResponse.json(
      { items, isAuthed: Boolean(userId) },
      { status: 200, headers }
    );
  } catch (error) {
    console.error("[GET /api/travel/likes]", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
