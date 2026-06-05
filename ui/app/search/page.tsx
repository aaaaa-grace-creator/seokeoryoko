import { Suspense } from "react";
import { buildPageMetadata } from "@/lib/site-seo";
import SearchPageClient from "./SearchPageClient";

/** 사이트 내 통합 검색 — Google 등 외부 검색 색인 제외 */
export const metadata = buildPageMetadata({
  title: "사이트 내 검색",
  description: "여행지, 회화, 커뮤니티 글을 사이트 안에서 검색합니다.",
  path: "/search",
  noIndex: true,
});

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-brand-bg text-sm text-gray-500">
          검색 페이지 불러오는 중...
        </div>
      }
    >
      <SearchPageClient />
    </Suspense>
  );
}
