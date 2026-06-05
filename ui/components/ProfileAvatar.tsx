"use client";

import { useState } from "react";
import type { UserRole } from "@/lib/roles";
import { isAdminRole, isSuperAdminRole } from "@/lib/roles";

export type ProfileAuthor = {
  id: number;
  name: string;
  profileImage: string | null;
  role?: UserRole | null;
};

type ProfileAvatarProps = {
  author: ProfileAuthor;
  size?: number;
  className?: string;
};

function CrownIcon({ variant }: { variant: "gold" | "blue" }) {
  const fill = variant === "gold" ? "#F5D565" : "#7EC8E8";
  const stroke = variant === "gold" ? "#E8B923" : "#5a9fc8";
  return (
    <svg
      viewBox="0 0 32 24"
      className="h-[38%] w-[55%] drop-shadow-sm"
      aria-hidden
    >
      <path
        d="M4 18 L6 8 L12 13 L16 5 L20 13 L26 8 L28 18 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <rect x="4" y="17" width="24" height="4" rx="1" fill={fill} stroke={stroke} strokeWidth="1" />
    </svg>
  );
}

function Sparkle({ className }: { className?: string }) {
  return (
    <span
      className={`pointer-events-none absolute block h-2 w-2 text-white/90 ${className}`}
      aria-hidden
    >
      <svg viewBox="0 0 12 12" className="h-full w-full">
        <path
          d="M6 0 L7 5 L12 6 L7 7 L6 12 L5 7 L0 6 L5 5 Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}

/** 관리자: 파란 테두리+왕관 / 최고관리자: 금색 왕관. 일반 사용자는 프레임 없음 */
export default function ProfileAvatar({
  author,
  size = 36,
  className = "",
}: ProfileAvatarProps) {
  const [error, setError] = useState(false);
  const role = author.role ?? null;
  const framed = role !== null && isAdminRole(role);
  const crownVariant = role && isSuperAdminRole(role) ? "gold" : "blue";
  const showImage = author.profileImage?.trim() && !error;

  const outer = framed ? Math.round(size * 1.22) : size;

  return (
    <div
      className={`relative shrink-0 ${className}`}
      style={{ width: outer, height: outer }}
    >
      {framed && (
        <>
          <div
            className="absolute inset-0 rounded-full border-[2.5px] border-[#8ecae6] bg-transparent shadow-[0_0_0_1px_rgba(255,255,255,0.5)_inset]"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute left-1/2 top-0 z-20 flex -translate-x-1/2 -translate-y-[42%] items-end justify-center"
            aria-hidden
          >
            <CrownIcon variant={crownVariant} />
          </div>
          <Sparkle className="left-[6%] top-[42%]" />
          <Sparkle className="bottom-[12%] right-[8%] h-1.5 w-1.5" />
        </>
      )}

      <div
        className={`absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full bg-brand-bg text-sm ${
          framed ? "ring-1 ring-white/60" : "border border-brand-decor"
        }`}
        style={{ width: size, height: size }}
      >
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={author.profileImage as string}
            alt={author.name}
            className="h-full w-full object-cover"
            onError={() => setError(true)}
          />
        ) : (
          <span className="text-base leading-none" aria-hidden>
            👤
          </span>
        )}
      </div>
    </div>
  );
}
