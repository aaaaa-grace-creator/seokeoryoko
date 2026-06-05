"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { CardBubbleOutline } from "@/components/CommunityPostFrame";
import { useLoginPrompt } from "@/lib/login-prompt-context";
import ProfileAvatar, { type ProfileAuthor } from "@/components/ProfileAvatar";
import type { UserRole } from "@/lib/roles";
import {
  canDeleteAnyBoardPost,
  canEditBoardPost,
  isSuperAdminRole,
} from "@/lib/roles";

type Author = ProfileAuthor;

export type BoardPost = {
  id: number;
  title: string;
  content: string;
  createdAt: string;
  author: Author;
  likeCount: number;
  commentCount: number;
  isLiked: boolean;
  isPinned: boolean;
  pinnedAt: string | null;
};

type BoardComment = {
  id: number;
  content: string;
  createdAt: string;
  author: Author;
  isGuest?: boolean;
};

function formatDate(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(
    d.getDate()
  ).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(
    d.getMinutes()
  ).padStart(2, "0")}`;
}

export default function BoardPostCard({
  post,
  currentUserId,
  currentUserRole,
  onDeleted,
  onUpdated,
  onPinned,
}: {
  post: BoardPost;
  currentUserId: number | null;
  currentUserRole: UserRole | null;
  onDeleted: (id: number) => void;
  onUpdated: (post: BoardPost) => void;
  onPinned: (id: number, isPinned: boolean, pinnedAt: string | null) => void;
}) {
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [isLiked, setIsLiked] = useState(post.isLiked);
  const likeBusy = useRef(false);

  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<BoardComment[]>([]);
  const [commentCount, setCommentCount] = useState(post.commentCount);
  const [commentsLoaded, setCommentsLoaded] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(post.title);
  const [editContent, setEditContent] = useState(post.content);
  const [savingEdit, setSavingEdit] = useState(false);
  const [pinning, setPinning] = useState(false);
  const [isPinned, setIsPinned] = useState(post.isPinned);
  const promptLogin = useLoginPrompt();
  const isAuthed = currentUserId !== null;
  const isSuperAdmin =
    currentUserRole !== null && isSuperAdminRole(currentUserRole);
  const isMine = currentUserId !== null && currentUserId === post.author.id;
  const isAdmin = currentUserRole !== null && canDeleteAnyBoardPost(currentUserRole);
  const canDelete = isMine || isAdmin;
  const canEdit =
    currentUserRole !== null &&
    canEditBoardPost(currentUserRole, post.author.id, currentUserId);

  const loadComments = useCallback(async () => {
    try {
      const res = await fetch(`/api/board/posts/${post.id}/comments`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = (await res.json()) as { comments: BoardComment[] };
      setComments(data.comments);
      setCommentCount(data.comments.length);
      setCommentsLoaded(true);
    } catch {
      // 무시
    }
  }, [post.id]);

  useEffect(() => {
    if (showComments && !commentsLoaded) loadComments();
  }, [showComments, commentsLoaded, loadComments]);

  useEffect(() => {
    setIsPinned(post.isPinned);
  }, [post.isPinned]);

  async function toggleLike() {
    if (!isAuthed) {
      promptLogin();
      return;
    }
    if (likeBusy.current) return;
    likeBusy.current = true;

    const nextLiked = !isLiked;
    const prevLiked = isLiked;
    const prevCount = likeCount;

    setIsLiked(nextLiked);
    setLikeCount((c) => c + (nextLiked ? 1 : -1));

    try {
      const res = await fetch(`/api/board/posts/${post.id}/like`, {
        method: nextLiked ? "POST" : "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("like failed");
      const data = (await res.json()) as { count: number; isLiked: boolean };
      setLikeCount(data.count);
      setIsLiked(data.isLiked);
    } catch {
      setIsLiked(prevLiked);
      setLikeCount(prevCount);
    } finally {
      likeBusy.current = false;
    }
  }

  async function handleSaveEdit() {
    const title = editTitle.trim();
    const content = editContent.trim();
    if (!title || !content) {
      alert("제목과 내용을 모두 입력해 주세요.");
      return;
    }

    setSavingEdit(true);
    try {
      const res = await fetch(`/api/board/posts/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ title, content }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        alert(data.error ?? "수정에 실패했습니다.");
        return;
      }
      const data = (await res.json()) as {
        post: Pick<BoardPost, "id" | "title" | "content">;
      };
      onUpdated({
        ...post,
        title: data.post.title,
        content: data.post.content,
      });
      setIsEditing(false);
    } catch {
      alert("수정 중 오류가 발생했습니다.");
    } finally {
      setSavingEdit(false);
    }
  }

  function handleCancelEdit() {
    setEditTitle(post.title);
    setEditContent(post.content);
    setIsEditing(false);
  }

  async function handleTogglePin() {
    const nextPinned = !isPinned;
    setPinning(true);
    try {
      const res = await fetch(`/api/board/posts/${post.id}/pin`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ pinned: nextPinned }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        alert(data.error ?? "고정 설정에 실패했습니다.");
        return;
      }
      const data = (await res.json()) as {
        post: { isPinned: boolean; pinnedAt: string | null };
      };
      setIsPinned(data.post.isPinned);
      onPinned(
        post.id,
        data.post.isPinned,
        data.post.pinnedAt
          ? new Date(data.post.pinnedAt).toISOString()
          : null
      );
    } catch {
      alert("고정 설정 중 오류가 발생했습니다.");
    } finally {
      setPinning(false);
    }
  }

  async function handleDelete() {
    if (!confirm("이 글을 삭제할까요?")) return;
    try {
      const res = await fetch(`/api/board/posts/${post.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        alert(data.error ?? "삭제에 실패했습니다.");
        return;
      }
      onDeleted(post.id);
    } catch {
      alert("삭제 중 오류가 발생했습니다.");
    }
  }

  async function handleAddComment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const content = commentText.trim();
    if (!content) return;

    setSubmittingComment(true);
    try {
      const res = await fetch(`/api/board/posts/${post.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: isAuthed ? "include" : "same-origin",
        body: JSON.stringify({ content }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        alert(data.error ?? "댓글 작성에 실패했습니다.");
        return;
      }
      const data = (await res.json()) as { comment: BoardComment };
      setComments((prev) => [...prev, data.comment]);
      setCommentCount((c) => c + 1);
      setCommentText("");
    } catch {
      alert("댓글 작성 중 오류가 발생했습니다.");
    } finally {
      setSubmittingComment(false);
    }
  }

  return (
    <li className="list-none pt-2">
      <div
        className={`relative rounded-2xl border bg-white p-5 shadow-sm ring-1 ring-[#8ecae6]/35 sm:p-6 ${
          isPinned
            ? "border-[#74b8de] ring-2 ring-[#74b8de]/30"
            : "border-brand-decor"
        }`}
      >
        <CardBubbleOutline />
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <ProfileAvatar author={post.author} size={36} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold text-[#5a9fc8]">{post.author.name}</p>
              {isPinned && (
                <span className="rounded-full bg-[#74b8de]/15 px-2 py-0.5 text-[11px] font-semibold text-[#5a9fc8]">
                  상단 고정
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400">{formatDate(post.createdAt)}</p>
          </div>
        </div>
        {(isSuperAdmin || canEdit || canDelete) && (
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-3">
            {isSuperAdmin && !isEditing && (
              <button
                type="button"
                onClick={handleTogglePin}
                disabled={pinning}
                className="text-xs text-[#5a9fc8] transition hover:text-[#3d8ab5] disabled:opacity-60"
              >
                {pinning
                  ? "처리 중..."
                  : isPinned
                    ? "고정 해제"
                    : "상단 고정"}
              </button>
            )}
            {canEdit && !isEditing && (
              <button
                type="button"
                onClick={() => {
                  setEditTitle(post.title);
                  setEditContent(post.content);
                  setIsEditing(true);
                }}
                className="text-xs text-gray-400 transition hover:text-[#5a9fc8]"
              >
                {isAdmin && !isMine ? "관리자 수정" : "수정"}
              </button>
            )}
            {canDelete && !isEditing && (
              <button
                type="button"
                onClick={handleDelete}
                className="text-xs text-gray-400 transition hover:text-red-500"
                aria-label={isAdmin && !isMine ? "관리자 삭제" : "삭제"}
              >
                {isAdmin && !isMine ? "관리자 삭제" : "삭제"}
              </button>
            )}
          </div>
        )}
      </div>

      {isEditing ? (
        <div className="mt-4 space-y-3">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            maxLength={60}
            className="w-full rounded-lg border border-brand-decor px-3 py-2.5 text-sm font-bold text-gray-900 outline-none transition focus:border-brand-light focus:ring-2 focus:ring-brand-light/40"
          />
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            rows={4}
            maxLength={1000}
            className="w-full resize-none rounded-lg border border-brand-decor px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-brand-light focus:ring-2 focus:ring-brand-light/40"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={handleCancelEdit}
              className="rounded-full border border-brand-decor px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-brand-bg"
            >
              취소
            </button>
            <button
              type="button"
              onClick={handleSaveEdit}
              disabled={savingEdit}
              className="rounded-full bg-brand-light px-5 py-2 text-sm font-semibold text-gray-800 shadow-sm transition hover:bg-brand-light/90 disabled:opacity-60"
            >
              {savingEdit ? "저장 중..." : "저장"}
            </button>
          </div>
        </div>
      ) : (
        <>
          <h3 className="mt-4 text-lg font-bold text-gray-900">{post.title}</h3>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-700">
            {post.content}
          </p>
        </>
      )}

      <div className="mt-4 flex items-center gap-4 border-t border-brand-decor/60 pt-3">
        <button
          type="button"
          onClick={toggleLike}
          className="inline-flex items-center gap-1.5 text-sm text-gray-600 transition hover:text-pink-500"
          aria-pressed={isLiked}
          aria-label="좋아요"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill={isLiked ? "#ec4899" : "none"}
            stroke={isLiked ? "#ec4899" : "currentColor"}
            strokeWidth={2}
          >
            <path d="M12 21s-7.5-4.7-10-9.3C.5 8.4 2 5 5.2 5c2 0 3.3 1.1 4.1 2.3l.7 1 .7-1C11.5 6.1 12.8 5 14.8 5 18 5 19.5 8.4 18 11.7 15.5 16.3 12 21 12 21z" />
          </svg>
          <span className={isLiked ? "font-semibold text-pink-500" : ""}>
            {likeCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setShowComments((v) => !v)}
          className="inline-flex items-center gap-1.5 text-sm text-gray-600 transition hover:text-[#5a9fc8]"
          aria-label="댓글"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.7a8.5 8.5 0 0 1-.9-3.8A8.38 8.38 0 0 1 12.5 3 8.38 8.38 0 0 1 21 11.5z" />
          </svg>
          <span>{commentCount}</span>
        </button>
      </div>

      {showComments && (
        <div className="mt-4 space-y-4 border-t border-brand-decor/60 pt-4">
          {comments.length > 0 ? (
            <ul className="space-y-3">
              {comments.map((c) => (
                <li key={c.id} className="flex items-start gap-2.5">
                  <ProfileAvatar author={c.author} size={28} />
                  <div className="min-w-0 flex-1 rounded-xl bg-brand-bg px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#5a9fc8]">
                        {c.author.name}
                      </span>
                      <span className="text-[11px] text-gray-400">
                        {formatDate(c.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 whitespace-pre-line break-words text-sm text-gray-700">
                      {c.content}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-400">첫 댓글을 남겨보세요.</p>
          )}

          <form onSubmit={handleAddComment} className="flex items-center gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="댓글을 입력해 주세요."
              maxLength={300}
              className="min-w-0 flex-1 rounded-full border border-brand-decor px-4 py-2 text-sm text-gray-900 outline-none transition focus:border-brand-light focus:ring-2 focus:ring-brand-light/40"
            />
            <button
              type="submit"
              disabled={submittingComment || !commentText.trim()}
              className="shrink-0 rounded-full bg-brand-light px-4 py-2 text-sm font-semibold text-gray-800 shadow-sm transition hover:bg-brand-light/90 disabled:opacity-60"
            >
              등록
            </button>
          </form>
        </div>
      )}
      </div>
    </li>
  );
}
