"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  destinations,
  getUniqueRegions,
  SHINKAI_MAKOTO_FILTER,
  type Destination,
} from "@/data/destinations";
import DestinationLikeButton, {
  type LikeState,
} from "@/components/DestinationLikeButton";
import { destinationDetailHref } from "@/lib/destination-nav";

type FilterKey = string | null;

export default function DestinationGrid() {
  const regions = useMemo(() => getUniqueRegions(destinations), []);
  const [selectedFilter, setSelectedFilter] = useState<FilterKey>(null);

  useEffect(() => {
    if (window.location.hash !== "#destinations") return;
    const el = document.getElementById("destinations");
    if (!el) return;
    requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  const filtered: Destination[] = useMemo(() => {
    if (!selectedFilter) return destinations;
    if (selectedFilter === SHINKAI_MAKOTO_FILTER.key) {
      const ids = new Set<string>(SHINKAI_MAKOTO_FILTER.ids);
      return destinations.filter((d) => ids.has(d.id));
    }
    return destinations.filter((d) => d.region === selectedFilter);
  }, [selectedFilter]);

  const filteredIds = useMemo(
    () => filtered.map((p) => p.id).join(","),
    [filtered]
  );

  const [likeMap, setLikeMap] = useState<Record<string, LikeState>>({});
  const [likeAuthed, setLikeAuthed] = useState<boolean | null>(null);

  const loadBatchLikes = useCallback(async () => {
    if (!filteredIds) return;
    try {
      const res = await fetch(`/api/travel/likes?ids=${encodeURIComponent(filteredIds)}`, {
        credentials: "include",
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        items: Record<string, LikeState>;
        isAuthed: boolean;
      };
      setLikeMap(data.items ?? {});
      setLikeAuthed(Boolean(data.isAuthed));
    } catch {
      // noop
    }
  }, [filteredIds]);

  useEffect(() => {
    loadBatchLikes();
  }, [loadBatchLikes]);

  const handleBatchLikeUpdate = useCallback((placeId: string, state: LikeState) => {
    setLikeMap((prev) => ({ ...prev, [placeId]: state }));
  }, []);

  /** 좋아요 많은 순 (동점이면 기존 필터 순서 유지) */
  const sortedByLikes = useMemo(() => {
    const orderIndex = new Map(filtered.map((d, i) => [d.id, i]));
    return [...filtered].sort((a, b) => {
      const countDiff =
        (likeMap[b.id]?.count ?? 0) - (likeMap[a.id]?.count ?? 0);
      if (countDiff !== 0) return countDiff;
      return (orderIndex.get(a.id) ?? 0) - (orderIndex.get(b.id) ?? 0);
    });
  }, [filtered, likeMap]);

  return (
    <section id="destinations" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6 flex justify-center">
        <Image
          src="/destinations-heading.png"
          alt="추천 여행지"
          width={1024}
          height={361}
          className="h-auto w-full max-w-[260px] sm:max-w-[320px]"
        />
      </div>

      <div className="mb-8 flex flex-wrap justify-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => setSelectedFilter(null)}
          className={`rounded-full px-4 py-2 text-sm font-medium transition ${
            selectedFilter === null
              ? "bg-[#74b8de] text-white shadow-md"
              : "bg-white text-[#74b8de] shadow-sm hover:bg-brand-decor/60"
          }`}
        >
          전체
        </button>
        <button
          type="button"
          onClick={() => setSelectedFilter(SHINKAI_MAKOTO_FILTER.key)}
          className={`rounded-full px-4 py-2 text-sm font-medium transition ${
            selectedFilter === SHINKAI_MAKOTO_FILTER.key
              ? "bg-[#74b8de] text-white shadow-md"
              : "bg-white text-[#74b8de] shadow-sm hover:bg-brand-decor/60"
          }`}
        >
          {SHINKAI_MAKOTO_FILTER.label}
        </button>
        {regions.map((region) => (
          <button
            key={region}
            type="button"
            onClick={() => setSelectedFilter(region)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              selectedFilter === region
                ? "bg-[#74b8de] text-white shadow-md"
                : "bg-white text-[#74b8de] shadow-sm hover:bg-brand-decor/60"
            }`}
          >
            {region}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {sortedByLikes.map((place) => (
          <article
            key={place.id}
            className="group relative overflow-hidden rounded-2xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-lg"
          >
            <Link
              href={destinationDetailHref(place.id, "home")}
              className="block"
            >
              <div className="relative aspect-[1.618/1] overflow-hidden">
                <Image
                  src={place.image}
                  alt={place.name}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 py-2">
                  <p className="text-center text-sm font-semibold text-white sm:text-base">
                    {place.name}
                  </p>
                </div>
              </div>
            </Link>
            <div className="absolute right-2 top-2 z-10">
              <DestinationLikeButton
                placeId={place.id}
                compact
                batchState={likeMap[place.id] ?? { count: 0, isLiked: false }}
                batchIsAuthed={likeAuthed}
                onBatchUpdate={handleBatchLikeUpdate}
              />
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="py-12 text-center text-gray-500">
          해당 조건의 여행지가 없습니다.
        </p>
      )}
    </section>
  );
}
