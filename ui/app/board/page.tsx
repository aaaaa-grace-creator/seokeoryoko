"use client";

import { FormEvent, useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { PencilIcon } from "@/components/NavIcons";
import Footer from "@/components/Footer";
import BoardPostCard, { BoardPost } from "@/components/BoardPostCard";
import { sortBoardPosts } from "@/lib/board-posts";
import type { UserRole } from "@/lib/roles";

export default function BoardPage() {
  const [posts, setPosts] = useState<BoardPost[]>([]);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isWriting, setIsWriting] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadPosts() {
      try {
        const res = await fetch("/api/board/posts", {
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          posts: BoardPost[];
          currentUserId: number | null;
          currentUserRole: UserRole | null;
        };
        setPosts(sortBoardPosts(data.posts));
        setCurrentUserId(data.currentUserId);
        setCurrentUserRole(data.currentUserRole ?? null);
      } catch {
        setPosts([]);
      } finally {
        setLoading(false);
      }
    }
    loadPosts();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert("제목과 내용을 모두 입력해 주세요.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/board/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ title, content }),
      });
      if (res.status === 401) {
        alert("로그인이 필요합니다.");
        return;
      }
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        alert(data.error ?? "게시글 작성에 실패했습니다.");
        return;
      }
      const data = (await res.json()) as { post: BoardPost };
      setPosts((prev) => sortBoardPosts([data.post, ...prev]));
      setTitle("");
      setContent("");
      setIsWriting(false);
    } catch {
      alert("게시글 작성 중 오류가 발생했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleDeleted(id: number) {
    setPosts((prev) => prev.filter((p) => p.id !== id));
  }

  function handleUpdated(updated: BoardPost) {
    setPosts((prev) =>
      sortBoardPosts(
        prev.map((p) =>
          p.id === updated.id
            ? {
                ...p,
                title: updated.title,
                content: updated.content,
              }
            : p
        )
      )
    );
  }

  function handlePinned(
    id: number,
    isPinned: boolean,
    pinnedAt: string | null
  ) {
    setPosts((prev) =>
      sortBoardPosts(
        prev.map((p) =>
          p.id === id ? { ...p, isPinned, pinnedAt } : p
        )
      )
    );
  }

  const isLoggedIn = currentUserId !== null;

  return (
    <div className="min-h-screen bg-brand-bg">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-start justify-between gap-3">
          <h1 className="text-2xl font-bold text-gray-900">커뮤니티</h1>
          {isLoggedIn && !isWriting && (
            <button
              type="button"
              onClick={() => setIsWriting(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-light text-gray-800 shadow-sm transition hover:bg-brand-light/90"
              aria-label="글쓰기"
              title="글쓰기"
            >
              <PencilIcon className="h-5 w-5" />
            </button>
          )}
        </div>

        {isWriting && (
          <section className="mb-8 rounded-2xl border border-brand-decor bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-base font-semibold text-gray-800">글쓰기</h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="제목"
                maxLength={60}
                className="w-full rounded-lg border border-brand-decor px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-brand-light focus:ring-2 focus:ring-brand-light/40"
              />
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={4}
                placeholder="여행지에 대한 이야기를 남겨주세요."
                maxLength={1000}
                className="w-full resize-none rounded-lg border border-brand-decor px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-brand-light focus:ring-2 focus:ring-brand-light/40"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsWriting(false)}
                  className="rounded-full border border-brand-decor px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-brand-bg"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-brand-light px-5 py-2 text-sm font-semibold text-gray-800 shadow-sm transition hover:bg-brand-light/90 disabled:opacity-60"
                >
                  {submitting ? "등록 중..." : "등록하기"}
                </button>
              </div>
            </form>
          </section>
        )}

        <section>
          {loading ? (
            <p className="rounded-2xl border border-brand-decor bg-white p-8 text-center text-sm text-gray-500 shadow-sm">
              불러오는 중...
            </p>
          ) : posts.length === 0 ? (
            <p className="rounded-2xl border border-brand-decor bg-white p-8 text-center text-sm text-gray-500 shadow-sm">
              게시물이 없습니다.
            </p>
          ) : (
            <ul className="space-y-4">
              {posts.map((post) => (
                <BoardPostCard
                  key={post.id}
                  post={post}
                  currentUserId={currentUserId}
                  currentUserRole={currentUserRole}
                  onDeleted={handleDeleted}
                  onUpdated={handleUpdated}
                  onPinned={handlePinned}
                />
              ))}
            </ul>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
