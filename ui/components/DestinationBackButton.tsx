"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";

type Props = {
  fallbackHref: string;
};

function canUseHistoryBack(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }
  if (!document.referrer) return false;
  try {
    return new URL(document.referrer).origin === window.location.origin;
  } catch {
    return false;
  }
}

export default function DestinationBackButton({ fallbackHref }: Props) {
  const router = useRouter();

  const handleBack = useCallback(() => {
    if (canUseHistoryBack()) {
      router.back();
      return;
    }
    router.push(fallbackHref);
  }, [router, fallbackHref]);

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label="이전 화면으로 돌아가기"
      title="이전 화면으로 돌아가기"
      className="absolute -left-6 top-5 z-10 translate-y-[0.08em] text-5xl leading-[0.75] text-gray-600 transition hover:text-gray-900 sm:-left-10 sm:translate-y-[0.1em] sm:text-6xl"
    >
      ‹
    </button>
  );
}
