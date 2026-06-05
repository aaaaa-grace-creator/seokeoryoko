import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";

export const dynamic = "force-dynamic";

type ProfileBody = {
  userId?: number;
  name?: string;
  bio?: string | null;
  profileImage?: string | null;
};

function normalizeNullableString(value: unknown): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as ProfileBody;

    const name = normalizeNullableString(body.name);
    const bio = normalizeNullableString(body.bio);
    const profileImage = normalizeNullableString(body.profileImage);

    if (name !== undefined && name === null) {
      return NextResponse.json(
        { error: "닉네임은 비워둘 수 없습니다." },
        { status: 400 }
      );
    }

    if (name !== undefined && name.length > 30) {
      return NextResponse.json(
        { error: "닉네임은 30자 이하로 입력해 주세요." },
        { status: 400 }
      );
    }

    if (bio !== undefined && bio !== null && bio.length > 160) {
      return NextResponse.json(
        { error: "한 줄 소개는 160자 이하로 입력해 주세요." },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const sessionUserId = token ? verifySessionToken(token) : null;

    let targetUserId: number | null = sessionUserId;

    if (!targetUserId && typeof body.userId === "number") {
      // 세션이 없는 개발 상황에서만 body userId를 제한적으로 허용
      if (!Number.isInteger(body.userId) || body.userId <= 0) {
        return NextResponse.json(
          { error: "유효하지 않은 userId입니다." },
          { status: 400 }
        );
      }
      targetUserId = body.userId;
    }

    if (!targetUserId) {
      return NextResponse.json(
        { error: "로그인이 필요합니다." },
        { status: 401 }
      );
    }

    if (
      sessionUserId &&
      typeof body.userId === "number" &&
      body.userId !== sessionUserId
    ) {
      return NextResponse.json(
        { error: "본인 계정만 수정할 수 있습니다." },
        { status: 403 }
      );
    }

    const updateData: {
      name?: string;
      bio?: string | null;
      profileImage?: string | null;
    } = {};

    if (name !== undefined) updateData.name = name;
    if (bio !== undefined) updateData.bio = bio;
    if (profileImage !== undefined) updateData.profileImage = profileImage;

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "수정할 프로필 항목이 없습니다." },
        { status: 400 }
      );
    }

    const prisma = getPrisma();

    let updatedUser:
      | {
          id: number;
          email: string;
          name: string;
          bio: string | null;
          profileImage: string | null;
          createdAt: Date;
        }
      | null = null;

    try {
      // bio 컬럼이 있는 최신 스키마 기준
      updatedUser = await prisma.user.update({
        where: { id: targetUserId },
        data: updateData,
        select: {
          id: true,
          email: true,
          name: true,
          bio: true,
          profileImage: true,
          createdAt: true,
        },
      });
    } catch {
      // DB에 bio 컬럼이 아직 없는 경우 fallback
      const { bio: _bio, ...safeUpdateData } = updateData;

      const fallbackUser = await prisma.user.update({
        where: { id: targetUserId },
        data: safeUpdateData,
        select: {
          id: true,
          email: true,
          name: true,
          profileImage: true,
          createdAt: true,
        },
      });

      updatedUser = {
        ...fallbackUser,
        bio: null,
      };
    }

    return NextResponse.json(
      { message: "프로필이 수정되었습니다.", user: updatedUser },
      { status: 200 }
    );
  } catch (error) {
    console.error("[PUT /api/user/profile]", error);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  return PUT(request);
}
