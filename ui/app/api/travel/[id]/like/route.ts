import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function getPlaceId(context: RouteContext): Promise<string> {
  const params = await context.params;
  return params.id;
}

async function getSessionUserId(): Promise<number | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function GET(_: Request, context: RouteContext) {
  try {
    const placeId = (await getPlaceId(context)).trim();
    if (!placeId) {
      return NextResponse.json({ error: "유효하지 않은 placeId입니다." }, { status: 400 });
    }

    const userId = await getSessionUserId();
    const prisma = getPrisma();

    const countPromise = prisma.like.count({ where: { placeId } });
    const likedPromise = userId
      ? prisma.like.findUnique({
          where: { userId_placeId: { userId, placeId } },
          select: { id: true },
        })
      : Promise.resolve(null);

    const [count, liked] = await Promise.all([countPromise, likedPromise]);

    return NextResponse.json(
      {
        count,
        isLiked: Boolean(liked),
        isAuthed: Boolean(userId),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[GET /api/travel/[id]/like]", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function POST(_: Request, context: RouteContext) {
  try {
    const placeId = (await getPlaceId(context)).trim();
    if (!placeId) {
      return NextResponse.json({ error: "유효하지 않은 placeId입니다." }, { status: 400 });
    }

    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const prisma = getPrisma();
    await prisma.like.upsert({
      where: { userId_placeId: { userId, placeId } },
      update: {},
      create: { userId, placeId },
      select: { id: true },
    });

    const count = await prisma.like.count({ where: { placeId } });
    return NextResponse.json({ message: "좋아요 등록", count, isLiked: true }, { status: 200 });
  } catch (error) {
    console.error("[POST /api/travel/[id]/like]", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function DELETE(_: Request, context: RouteContext) {
  try {
    const placeId = (await getPlaceId(context)).trim();
    if (!placeId) {
      return NextResponse.json({ error: "유효하지 않은 placeId입니다." }, { status: 400 });
    }

    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const prisma = getPrisma();
    await prisma.like.deleteMany({
      where: { userId, placeId },
    });

    const count = await prisma.like.count({ where: { placeId } });
    return NextResponse.json({ message: "좋아요 취소", count, isLiked: false }, { status: 200 });
  } catch (error) {
    console.error("[DELETE /api/travel/[id]/like]", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
