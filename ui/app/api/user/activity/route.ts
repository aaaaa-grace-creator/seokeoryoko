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

export async function GET() {
  try {
    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const prisma = getPrisma();
    const [likes, recentViews] = await Promise.all([
      prisma.like.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        select: {
          placeId: true,
          createdAt: true,
        },
      }),
      prisma.recentView.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        select: {
          placeId: true,
          createdAt: true,
        },
      }),
    ]);

    return NextResponse.json({ likes, recentViews }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/user/activity]", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
