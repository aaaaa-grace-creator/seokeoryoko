import { NextResponse } from "next/server";
import { runSearch } from "@/lib/search-engine";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") ?? "";
    const data = await runSearch(q);
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("[GET /api/search]", error);
    return NextResponse.json({ error: "검색 중 오류가 발생했습니다." }, { status: 500 });
  }
}
