"use client";

import Image from "next/image";

/** 단일 비눗방울 */
function CommunityBubble({ className = "" }: { className?: string }) {
  return (
    <Image
      src="/community-bubble.png"
      alt=""
      width={48}
      height={48}
      unoptimized
      className={`h-full w-full object-contain drop-shadow-sm ${className}`}
      aria-hidden
    />
  );
}

/**
 * 카드 외곽선 장식 — 우상단 비눗방울 클러스터
 * (요청 반영: 우상단 큰 방울 1개 추가, 좌측/프로필 근처 방울 제거)
 */
export function CardBubbleOutline() {
  return (
    <>
      {/* 우상단 — 큰 방울 (상단 테두리) */}
      <span
        className="pointer-events-none absolute right-1 top-0 z-20 h-10 w-10 -translate-y-1/2 sm:right-2 sm:h-11 sm:w-11"
        aria-hidden
      >
        <CommunityBubble />
      </span>
      {/* 우상단 — 추가 큰 방울 (기존 큰 방울 옆에 겹침) */}
      <span
        className="pointer-events-none absolute right-6 top-0 z-20 h-11 w-11 -translate-y-1/2 sm:right-8 sm:h-12 sm:w-12"
        aria-hidden
      >
        <CommunityBubble />
      </span>
    </>
  );
}
