"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { destinations } from "@/data/destinations";
import { destinationDetailHref } from "@/lib/destination-nav";

export default function ActivityCarousel({
  placeIds,
}: {
  placeIds: string[];
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // 카드가 3개 이하면 화살표가 동작하지 않음 (공간은 항상 유지해 시작점을 맞춤)
  const showArrows = placeIds.length > 3;

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 1);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [updateScrollState, placeIds.length]);

  const handleScroll = (direction: -1 | 1) => {
    scrollRef.current?.scrollBy({ left: direction * 220, behavior: "smooth" });
  };

  return (
    <div className="mt-4 flex items-center gap-2">
      <button
        type="button"
        onClick={() => handleScroll(-1)}
        aria-label="이전"
        className={`shrink-0 text-5xl leading-none text-gray-400 transition hover:text-gray-700 ${
          showArrows && canScrollLeft ? "" : "invisible"
        }`}
      >
        ‹
      </button>

      <div
        ref={scrollRef}
        className="flex flex-1 gap-4 overflow-x-auto scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {placeIds.map((placeId) => {
          const place = destinations.find((d) => d.id === placeId);
          return (
            <Link
              key={placeId}
              href={destinationDetailHref(placeId, "profile")}
              className="group relative w-44 shrink-0 overflow-hidden rounded-sm border border-brand-decor bg-[#e8f4f8] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative aspect-[1.618/1] w-full overflow-hidden bg-brand-bg">
                {place?.image && (
                  <Image
                    src={place.image}
                    alt={place.name}
                    fill
                    sizes="176px"
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-2 py-2">
                  <p className="truncate text-center text-sm font-semibold text-white">
                    {place?.name ?? placeId}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => handleScroll(1)}
        aria-label="다음"
        className={`shrink-0 text-5xl leading-none text-gray-400 transition hover:text-gray-700 ${
          showArrows && canScrollRight ? "" : "invisible"
        }`}
      >
        ›
      </button>
    </div>
  );
}
