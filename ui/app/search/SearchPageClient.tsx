"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import type { SearchResponse, SearchResult } from "@/lib/search-engine";

const TYPE_LABEL: Record<SearchResult["type"], string> = {
  destination: "여행지",
  conversation: "회화",
  board: "커뮤니티",
};

function ResultGroup({
  type,
  items,
}: {
  type: SearchResult["type"];
  items: SearchResult[];
}) {
  if (items.length === 0) return null;

  return (
    <section className="mt-8">
      <h2 className="mb-3 text-base font-semibold text-gray-800">
        {TYPE_LABEL[type]} ({items.length})
      </h2>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={`${item.type}-${item.id}`}>
            <Link
              href={item.href}
              className="block rounded-xl border border-brand-decor bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-gray-900">{item.title}</p>
                <span className="shrink-0 rounded-full bg-brand-light/40 px-2 py-0.5 text-xs font-medium text-[#5a9fc8]">
                  {item.categoryLabel}
                </span>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-gray-600">{item.snippet}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function SearchPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(initialQ);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<SearchResponse | null>(null);

  const runQuery = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) {
      setData(null);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        setData(null);
        return;
      }
      const json = (await res.json()) as SearchResponse;
      setData(json);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialQ.trim()) {
      runQuery(initialQ);
    }
  }, [initialQ, runQuery]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
    runQuery(trimmed);
  }

  const destinationItems =
    data?.results.filter((item) => item.type === "destination") ?? [];
  const conversationItems =
    data?.results.filter((item) => item.type === "conversation") ?? [];
  const boardItems = data?.results.filter((item) => item.type === "board") ?? [];

  return (
    <div className="min-h-screen bg-brand-bg">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900">검색</h1>
        <p className="mt-2 text-sm text-gray-600">
          여행지, 회화 표현, 커뮤니티 글을 한곳에서 검색합니다.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="예: 시부야, 안녕하세요, 신주쿠"
            className="min-w-0 flex-1 rounded-full border border-brand-decor bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition focus:border-brand-light focus:ring-2 focus:ring-brand-light/40"
            aria-label="검색어"
          />
          <button
            type="submit"
            disabled={loading}
            className="shrink-0 rounded-full bg-brand-light px-5 py-2.5 text-sm font-semibold text-gray-800 shadow-sm transition hover:bg-brand-light/90 disabled:opacity-60"
          >
            {loading ? "검색 중..." : "검색"}
          </button>
        </form>

        {loading && (
          <p className="mt-8 text-center text-sm text-gray-500">검색 중...</p>
        )}

        {!loading && data && data.counts.total === 0 && (
          <p className="mt-8 rounded-2xl border border-brand-decor bg-white p-8 text-center text-sm text-gray-500 shadow-sm">
            「{data.query}」에 대한 결과가 없습니다.
          </p>
        )}

        {!loading && data && data.counts.total > 0 && (
          <>
            <p className="mt-4 text-sm text-gray-500">
              총 {data.counts.total}건 (여행지 {data.counts.destination} · 회화{" "}
              {data.counts.conversation} · 커뮤니티 {data.counts.board})
            </p>
            <ResultGroup type="destination" items={destinationItems} />
            <ResultGroup type="conversation" items={conversationItems} />
            <ResultGroup type="board" items={boardItems} />
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
