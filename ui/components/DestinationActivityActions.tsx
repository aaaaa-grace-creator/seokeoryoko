"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLoginPrompt } from "@/lib/login-prompt-context";

export default function DestinationActivityActions({ placeId }: { placeId: string }) {
  const [count, setCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [isAuthed, setIsAuthed] = useState<boolean | null>(null);
  const [likeLoading, setLikeLoading] = useState(false);
  const loadingRef = useRef(false);
  const promptLogin = useLoginPrompt();

  useEffect(() => {
    async function postRecentView() {
      try {
        await fetch("/api/travel/recent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ placeId }),
        });
      } catch {
        // recent 저장 실패는 UX를 막지 않음
      }
    }

    postRecentView();
  }, [placeId]);

  const loadLikeState = useCallback(async () => {
    try {
      const res = await fetch(`/api/travel/${placeId}/like`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) return;

      const data = (await res.json()) as {
        count?: number;
        isLiked?: boolean;
        isAuthed?: boolean;
      };

      if (loadingRef.current) {
        setIsAuthed(Boolean(data.isAuthed));
        return;
      }
      setCount(data.count ?? 0);
      setIsLiked(Boolean(data.isLiked));
      setIsAuthed(Boolean(data.isAuthed));
    } catch {
      // noop
    }
  }, [placeId]);

  useEffect(() => {
    loadLikeState();

    const interval = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      loadLikeState();
    }, 60_000);
    const onFocus = () => loadLikeState();
    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [loadLikeState]);

  const heartLabel = useMemo(() => (isLiked ? "좋아요 취소" : "좋아요"), [isLiked]);

  async function handleToggleLike() {
    if (likeLoading) return;

    if (isAuthed === false) {
      promptLogin();
      return;
    }

    const prevLiked = isLiked;
    const prevCount = count;
    const nextLiked = !prevLiked;
    const nextCount = Math.max(0, prevCount + (nextLiked ? 1 : -1));

    setIsLiked(nextLiked);
    setCount(nextCount);
    setLikeLoading(true);
    loadingRef.current = true;

    try {
      const method = prevLiked ? "DELETE" : "POST";
      const res = await fetch(`/api/travel/${placeId}/like`, {
        method,
        credentials: "include",
      });

      if (res.status === 401) {
        setIsAuthed(false);
        setIsLiked(prevLiked);
        setCount(prevCount);
        promptLogin();
        return;
      }

      const data = (await res.json()) as {
        error?: string;
        count?: number;
        isLiked?: boolean;
      };

      if (!res.ok) {
        setIsLiked(prevLiked);
        setCount(prevCount);
        alert(data.error ?? "좋아요 처리에 실패했습니다.");
        return;
      }

      setIsAuthed(true);
      setIsLiked(typeof data.isLiked === "boolean" ? data.isLiked : nextLiked);
      setCount(typeof data.count === "number" ? data.count : nextCount);
    } catch {
      setIsLiked(prevLiked);
      setCount(prevCount);
      alert("네트워크 오류가 발생했습니다.");
    } finally {
      setLikeLoading(false);
      loadingRef.current = false;
    }
  }

  return (
    <div className="mt-2 flex items-center gap-2">
      <button
        type="button"
        onClick={handleToggleLike}
        disabled={likeLoading}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium transition disabled:opacity-60 ${
          isLiked
            ? "border-pink-400 bg-pink-50 text-pink-600"
            : "border-brand-decor bg-white text-gray-700 hover:bg-brand-bg"
        }`}
        aria-label={heartLabel}
        title={heartLabel}
      >
        <span className={isLiked ? "text-pink-500" : "text-gray-500"}>
          {isLiked ? "♥" : "♡"}
        </span>
        <span>{count}</span>
      </button>
      {isAuthed === false && (
        <span className="text-xs text-gray-500">로그인 후 이용 가능</span>
      )}
    </div>
  );
}
