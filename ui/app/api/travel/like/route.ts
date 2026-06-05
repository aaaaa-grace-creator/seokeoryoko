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

function parsePlaceId(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function POST(request: Request) {
  try {
    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const body = (await request.json()) as { placeId?: string };
    const placeId = parsePlaceId(body.placeId);
    if (!placeId) {
      return NextResponse.json({ error: "placeId는 필수입니다." }, { status: 400 });
    }

    const prisma = getPrisma();
    const like = await prisma.like.upsert({
      where: {
        userId_placeId: { userId, placeId },
      },
      create: {
        userId,
        placeId,
      },
      update: {},
      select: {
        id: true,
        userId: true,
        placeId: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ message: "좋아요가 등록되었습니다.", like }, { status: 200 });
  } catch (error) {
    console.error("[POST /api/travel/like]", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const body = (await request.json()) as { placeId?: string };
    const placeId = parsePlaceId(body.placeId);
    if (!placeId) {
      return NextResponse.json({ error: "placeId는 필수입니다." }, { status: 400 });
    }

    const prisma = getPrisma();
    await prisma.like.deleteMany({
      where: {
        userId,
        placeId,
      },
    });

    return NextResponse.json({ message: "좋아요가 취소되었습니다." }, { status: 200 });
  } catch (error) {
    console.error("[DELETE /api/travel/like]", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
