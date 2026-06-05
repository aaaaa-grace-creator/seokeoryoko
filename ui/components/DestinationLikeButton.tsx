"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLoginPrompt } from "@/lib/login-prompt-context";

export type LikeState = {
  count: number;
  isLiked: boolean;
};

const POLL_MS = 60_000;

export default function DestinationLikeButton({
  placeId,
  compact = false,
  batchState,
  batchIsAuthed,
  onBatchUpdate,
}: {
  placeId: string;
  compact?: boolean;
  /** 그리드에서 일괄 조회 시 — 개별 fetch/폴링 생략 */
  batchState?: LikeState;
  batchIsAuthed?: boolean | null;
  onBatchUpdate?: (placeId: string, state: LikeState) => void;
}) {
  const batchManaged = batchState !== undefined;

  const [state, setState] = useState<LikeState>(
    batchState ?? { count: 0, isLiked: false }
  );
  const [isAuthed, setIsAuthed] = useState<boolean | null>(
    batchIsAuthed ?? null
  );
  const [loading, setLoading] = useState(false);
  const loadingRef = useRef(false);
  const promptLogin = useLoginPrompt();

  useEffect(() => {
    if (batchManaged && batchState) {
      if (!loadingRef.current) setState(batchState);
      if (batchIsAuthed !== undefined) setIsAuthed(batchIsAuthed);
    }
  }, [batchManaged, batchState, batchIsAuthed]);

  const loadLikeState = useCallback(async () => {
    try {
      const res = await fetch(`/api/travel/${placeId}/like`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = (await res.json()) as LikeState & { isAuthed?: boolean };
      if (loadingRef.current) {
        setIsAuthed(Boolean(data.isAuthed));
        return;
      }
      setState({
        count: data.count ?? 0,
        isLiked: Boolean(data.isLiked),
      });
      setIsAuthed(Boolean(data.isAuthed));
    } catch {
      // noop
    }
  }, [placeId]);

  useEffect(() => {
    if (batchManaged) return;

    loadLikeState();

    const interval = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      loadLikeState();
    }, POLL_MS);
    const onFocus = () => loadLikeState();
    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [batchManaged, loadLikeState]);

  async function handleToggleLike(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (loading) return;

    const authed = batchManaged ? batchIsAuthed : isAuthed;
    if (authed === false) {
      promptLogin();
      return;
    }

    const prevState = state;
    const nextIsLiked = !prevState.isLiked;
    const nextCount = Math.max(0, prevState.count + (nextIsLiked ? 1 : -1));
    const nextState = { count: nextCount, isLiked: nextIsLiked };

    setState(nextState);
    setLoading(true);
    loadingRef.current = true;

    try {
      const method = prevState.isLiked ? "DELETE" : "POST";
      const res = await fetch(`/api/travel/${placeId}/like`, {
        method,
        credentials: "include",
      });

      if (res.status === 401) {
        if (!batchManaged) setIsAuthed(false);
        setState(prevState);
        promptLogin();
        return;
      }

      const data = (await res.json()) as {
        error?: string;
        count?: number;
        isLiked?: boolean;
      };

      if (!res.ok) {
        setState(prevState);
        alert(data.error ?? "좋아요 처리에 실패했습니다.");
        return;
      }

      const finalState: LikeState = {
        count: typeof data.count === "number" ? data.count : nextCount,
        isLiked: typeof data.isLiked === "boolean" ? data.isLiked : nextIsLiked,
      };
      setState(finalState);
      if (!batchManaged) setIsAuthed(true);
      onBatchUpdate?.(placeId, finalState);
    } catch {
      setState(prevState);
      alert("네트워크 오류가 발생했습니다.");
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggleLike}
      disabled={loading}
      className={`group inline-flex items-center gap-1 font-semibold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.75)] transition hover:scale-105 ${
        loading ? "opacity-60" : ""
      } ${compact ? "text-[11px]" : "text-xs"}`}
      aria-label={state.isLiked ? "좋아요 취소" : "좋아요"}
      title={state.isLiked ? "좋아요 취소" : "좋아요"}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="h-4 w-4 transition-transform duration-150 group-hover:scale-110"
      >
        <path
          d="M12 21s-7.5-4.35-9.75-8.4C.6 9.58 2.17 6 5.6 6c2.08 0 3.5 1.18 4.4 2.43C10.9 7.18 12.32 6 14.4 6c3.43 0 5 3.58 3.35 6.6C19.5 16.65 12 21 12 21z"
          fill={state.isLiked ? "#ec4899" : "transparent"}
          stroke={state.isLiked ? "#ec4899" : "white"}
          strokeWidth={2.6}
          strokeLinejoin="round"
        />
      </svg>
      <span>{state.count}</span>
    </button>
  );
}
