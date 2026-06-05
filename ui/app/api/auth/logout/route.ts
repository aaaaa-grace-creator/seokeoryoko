import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  getClearSessionCookieOptions,
} from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST() {
  const response = NextResponse.json({ message: "로그아웃되었습니다." });
  response.cookies.set(SESSION_COOKIE_NAME, "", getClearSessionCookieOptions());
  return response;
}
