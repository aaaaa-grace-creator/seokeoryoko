"use client";

import { FormEvent, useEffect, useState } from "react";
import Footer from "@/components/Footer";
import GuestInquiryConfirmModal from "@/components/GuestInquiryConfirmModal";
import Navbar from "@/components/Navbar";

const faqs = [
  {
    q: "회원가입은 어떻게 하나요?",
    a: "상단 우측의 '회원가입' 버튼을 눌러 이메일과 비밀번호로 가입할 수 있어요. 가입 후 로그인하면 좋아요, 최근 본 여행지 등의 기능을 이용할 수 있습니다.",
  },
  {
    q: "좋아요(하트)는 어떻게 사용하나요?",
    a: "여행지 카드나 상세 페이지의 하트를 누르면 좋아요가 등록됩니다. 한 계정당 여행지마다 한 번만 누를 수 있고, 다시 누르면 취소됩니다. 좋아요는 로그인한 회원만 이용할 수 있어요.",
  },
  {
    q: "최근 본 여행지는 어디서 확인하나요?",
    a: "로그인 후 프로필 페이지에서 '최근 본 여행지'와 '좋아요 누른 여행지'를 카드로 확인할 수 있습니다. 궁금한 점은 상단 메뉴의 Q & A에서 문의할 수 있어요.",
  },
  {
    q: "회화 기능은 무엇인가요?",
    a: "여행에 필요한 일본어 표현을 인사, 시장, 식당, 도움, 교통, 숙소 카테고리별로 모아두었어요. 카드에서 일본어, 한국어 발음, 뜻을 함께 볼 수 있습니다.",
  },
  {
    q: "커뮤니티는 어떤 공간인가요?",
    a: "다른 여행자들과 여행지에 대한 정보나 후기를 자유롭게 나눌 수 있는 공간입니다. 상단 메뉴의 커뮤니티에서 글을 작성해 보세요.",
  },
];

type InquiryReply = {
  id: number;
  content: string;
  createdAt: string;
  adminName: string;
};

type InquiryItem = {
  id: number;
  content: string;
  createdAt: string;
  authorName: string;
  contactEmail: string | null;
  isMine?: boolean;
  replies: InquiryReply[];
};

type InquiryScope = "none" | "guest_public" | "mine" | "all";

function formatDate(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(
    d.getDate()
  ).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(
    d.getMinutes()
  ).padStart(2, "0")}`;
}

function InquiryCard({
  item,
  isAdminView,
  canReply,
  replyDraft,
  onReplyDraftChange,
  onReplySubmit,
  replySubmitting,
}: {
  item: InquiryItem;
  isAdminView: boolean;
  canReply: boolean;
  replyDraft: string;
  onReplyDraftChange: (value: string) => void;
  onReplySubmit: () => void;
  replySubmitting: boolean;
}) {
  return (
    <li className="rounded-xl border border-brand-decor bg-brand-bg/50 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-[#5a9fc8]">{item.authorName}</p>
        <p className="text-xs text-gray-400">{formatDate(item.createdAt)}</p>
      </div>
      {isAdminView && item.contactEmail ? (
        <p className="mt-1 text-xs text-gray-500">연락처: {item.contactEmail}</p>
      ) : null}
      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-700">
        {item.content}
      </p>

      {item.replies.length > 0 && (
        <ul className="mt-4 space-y-2 border-t border-brand-decor/60 pt-3">
          {item.replies.map((reply) => (
            <li
              key={reply.id}
              className="rounded-lg bg-white px-3 py-2.5 ring-1 ring-brand-decor/50"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#5a9fc8]">
                  관리자 답변 · {reply.adminName}
                </p>
                <p className="text-[11px] text-gray-400">{formatDate(reply.createdAt)}</p>
              </div>
              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-gray-700">
                {reply.content}
              </p>
            </li>
          ))}
        </ul>
      )}

      {canReply && isAdminView && (
        <div className="mt-4 border-t border-brand-decor/60 pt-3">
          <p className="mb-2 text-xs font-medium text-gray-600">관리자 답변 작성</p>
          <textarea
            value={replyDraft}
            onChange={(e) => onReplyDraftChange(e.target.value)}
            rows={3}
            placeholder="문의에 대한 답변을 입력해 주세요."
            className="w-full resize-none rounded-lg border border-brand-decor px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-brand-light focus:ring-2 focus:ring-brand-light/40"
          />
          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={onReplySubmit}
              disabled={replySubmitting || !replyDraft.trim()}
              className="rounded-full bg-brand-light px-4 py-2 text-sm font-semibold text-gray-800 shadow-sm transition hover:bg-brand-light/90 disabled:opacity-60"
            >
              {replySubmitting ? "등록 중..." : "답변 등록"}
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

export default function QnaPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [loading, setLoading] = useState(true);
  const [scope, setScope] = useState<InquiryScope>("none");
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [inquiry, setInquiry] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});
  const [replySubmittingId, setReplySubmittingId] = useState<number | null>(null);
  const [showGuestConfirm, setShowGuestConfirm] = useState(false);

  const isAdmin = scope === "all";
  const isGuest = scope === "guest_public";
  const isMember = scope === "mine";

  async function loadInquiries() {
    try {
      const res = await fetch("/api/qna/inquiries", {
        cache: "no-store",
        credentials: "include",
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        inquiries: InquiryItem[];
        canReply?: boolean;
        scope: InquiryScope;
      };
      setInquiries(data.inquiries ?? []);
      setScope(data.scope ?? "none");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInquiries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleReplySubmit(inquiryId: number) {
    if (!isAdmin) return;

    const content = replyDrafts[inquiryId]?.trim() ?? "";
    if (!content) {
      alert("답변 내용을 입력해 주세요.");
      return;
    }

    setReplySubmittingId(inquiryId);
    try {
      const res = await fetch(`/api/qna/inquiries/${inquiryId}/replies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ content }),
      });
      const data = (await res.json()) as {
        error?: string;
        reply?: InquiryReply;
      };
      if (!res.ok) {
        alert(data.error ?? "답변 등록에 실패했습니다.");
        return;
      }
      if (data.reply) {
        setInquiries((prev) =>
          prev.map((item) =>
            item.id === inquiryId
              ? { ...item, replies: [...item.replies, data.reply as InquiryReply] }
              : item
          )
        );
        setReplyDrafts((prev) => ({ ...prev, [inquiryId]: "" }));
      }
    } catch {
      alert("답변 등록 중 오류가 발생했습니다.");
    } finally {
      setReplySubmittingId(null);
    }
  }

  async function submitInquiry() {
    setSubmitting(true);
    try {
      const res = await fetch("/api/qna/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ content: inquiry }),
      });
      const data = (await res.json()) as {
        message?: string;
        error?: string;
        inquiry?: InquiryItem;
      };
      if (!res.ok) {
        alert(data.error ?? "문의 등록에 실패했습니다.");
        return;
      }
      alert(data.message ?? "문의가 등록되었습니다.");
      setInquiry("");
      if (data.inquiry) {
        setInquiries((prev) => [data.inquiry as InquiryItem, ...prev]);
        if (isGuest) setScope("guest_public");
      }
    } catch {
      alert("문의 등록 중 오류가 발생했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!inquiry.trim()) {
      alert("문의 내용을 입력해 주세요.");
      return;
    }
    if (isGuest) {
      setShowGuestConfirm(true);
      return;
    }

    await submitInquiry();
  }

  return (
    <div className="min-h-screen bg-brand-bg">
      <GuestInquiryConfirmModal
        open={showGuestConfirm}
        onCancel={() => setShowGuestConfirm(false)}
        onConfirm={() => {
          setShowGuestConfirm(false);
          void submitInquiry();
        }}
      />
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="mb-2 text-2xl font-bold text-gray-900">Q &amp; A</h1>
        <p className="mb-8 text-sm text-gray-600">
          자주 묻는 질문을 확인하고, 궁금한 점은 문의해 주세요.
        </p>

        <section className="rounded-2xl border border-brand-decor bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-base font-semibold text-gray-800">자주 묻는 질문</h2>
          <ul className="mt-4 divide-y divide-brand-decor/70">
            {faqs.map((faq, index) => {
              const open = openIndex === index;
              return (
                <li key={faq.q} className="py-1">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(open ? null : index)}
                    className="flex w-full items-center justify-between gap-3 py-3 text-left"
                    aria-expanded={open}
                  >
                    <span className="text-sm font-medium text-gray-800">
                      Q. {faq.q}
                    </span>
                    <span
                      className={`shrink-0 text-gray-400 transition-transform ${
                        open ? "rotate-180" : ""
                      }`}
                      aria-hidden
                    >
                      ▾
                    </span>
                  </button>
                  {open && (
                    <p className="pb-4 pl-5 text-sm leading-relaxed text-gray-600">
                      {faq.a}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="mt-8 rounded-2xl border border-brand-decor bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-base font-semibold text-gray-800">문의하기</h2>
          {(loading || isAdmin || isMember) && (
            <p className="mt-2 text-sm text-gray-500">
              {loading
                ? "불러오는 중..."
                : isAdmin
                  ? "문의를 등록하고, 아래에서 전체 문의 내용을 확인·답변할 수 있습니다. 답변은 관리자만 작성할 수 있습니다."
                  : "문의는 프로필 닉네임으로 등록되며 비공개입니다. 본인 문의와 관리자 답변만 확인할 수 있습니다."}
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-4">
            <textarea
              value={inquiry}
              onChange={(e) => setInquiry(e.target.value)}
              rows={5}
              placeholder="문의 내용을 입력해 주세요."
              className="w-full resize-none rounded-lg border border-brand-decor px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-brand-light focus:ring-2 focus:ring-brand-light/40"
            />
            <div className="mt-3 flex justify-end">
              <button
                type="submit"
                disabled={submitting || loading}
                className="rounded-full bg-brand-light px-4 py-2 text-sm font-semibold text-gray-800 shadow-sm transition hover:bg-brand-light/90 disabled:opacity-60"
              >
                {submitting ? "등록 중..." : "문의 등록"}
              </button>
            </div>
          </form>

          {isAdmin && (
            <div className="mt-8 border-t border-brand-decor/70 pt-6">
              <h3 className="text-sm font-semibold text-gray-800">
                전체 문의 ({inquiries.length})
              </h3>
              {loading ? (
                <p className="mt-3 text-sm text-gray-500">불러오는 중...</p>
              ) : inquiries.length === 0 ? (
                <p className="mt-3 text-sm text-gray-500">등록된 문의가 없습니다.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {inquiries.map((item) => (
                    <InquiryCard
                      key={item.id}
                      item={item}
                      isAdminView
                      canReply
                      replyDraft={replyDrafts[item.id] ?? ""}
                      onReplyDraftChange={(value) =>
                        setReplyDrafts((prev) => ({ ...prev, [item.id]: value }))
                      }
                      onReplySubmit={() => handleReplySubmit(item.id)}
                      replySubmitting={replySubmittingId === item.id}
                    />
                  ))}
                </ul>
              )}
            </div>
          )}

          {!isAdmin && isGuest && (
            <div className="mt-8 border-t border-brand-decor/70 pt-6">
              <h3 className="text-sm font-semibold text-gray-800">
                문의 목록 ({inquiries.length})
              </h3>
              {loading ? (
                <p className="mt-3 text-sm text-gray-500">불러오는 중...</p>
              ) : inquiries.length === 0 ? (
                <p className="mt-3 text-sm text-gray-500">
                  등록된 공개 문의가 없습니다. 문의를 남기면 여기에 표시됩니다.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {inquiries.map((item) => (
                    <InquiryCard
                      key={item.id}
                      item={item}
                      isAdminView={false}
                      canReply={false}
                      replyDraft=""
                      onReplyDraftChange={() => {}}
                      onReplySubmit={() => {}}
                      replySubmitting={false}
                    />
                  ))}
                </ul>
              )}
            </div>
          )}

          {!isAdmin && isMember && (
            <div className="mt-8 border-t border-brand-decor/70 pt-6">
              <h3 className="text-sm font-semibold text-gray-800">내 문의</h3>
              {loading ? (
                <p className="mt-3 text-sm text-gray-500">불러오는 중...</p>
              ) : inquiries.length === 0 ? (
                <p className="mt-3 text-sm text-gray-500">등록된 문의가 없습니다.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {inquiries.map((item) => (
                    <InquiryCard
                      key={item.id}
                      item={item}
                      isAdminView={false}
                      canReply={false}
                      replyDraft=""
                      onReplyDraftChange={() => {}}
                      onReplySubmit={() => {}}
                      replySubmitting={false}
                    />
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
