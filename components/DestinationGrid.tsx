"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  destinations,
  getUniqueRegions,
  type Destination,
} from "@/data/destinations";

export default function DestinationGrid() {
  const regions = useMemo(() => getUniqueRegions(destinations), []);
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);

  const filtered: Destination[] = useMemo(() => {
    if (!selectedRegion) return destinations;
    return destinations.filter((d) => d.region === selectedRegion);
  }, [selectedRegion]);

  return (
    <section id="destinations" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h2 className="mb-6 text-center text-2xl font-bold text-gray-800 sm:text-3xl">
        추천 여행지
      </h2>

      <div className="mb-8 flex flex-wrap justify-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => setSelectedRegion(null)}
          className={`rounded-full px-4 py-2 text-sm font-medium transition ${
            selectedRegion === null
              ? "bg-brand-point text-white shadow-md"
              : "bg-white text-gray-600 shadow-sm hover:bg-brand-light/50"
          }`}
        >
          전체
        </button>
        {regions.map((region) => (
          <button
            key={region}
            type="button"
            onClick={() => setSelectedRegion(region)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              selectedRegion === region
                ? "bg-brand-point text-white shadow-md"
                : "bg-white text-gray-600 shadow-sm hover:bg-brand-light/50"
            }`}
          >
            {region}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((place) => (
          <Link
            key={place.id}
            href={`/destinations/${place.id}`}
            className="group overflow-hidden rounded-2xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image
                src={place.image}
                alt={place.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition duration-300 group-hover:scale-105"
              />
            </div>
            <div className="border-t border-brand-decor/50 bg-gradient-to-b from-white to-brand-bg/30 px-4 py-3">
              <h3 className="text-center text-base font-semibold text-gray-800 group-hover:text-brand-point">
                {place.name}
              </h3>
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="py-12 text-center text-gray-500">
          해당 지역의 여행지가 없습니다.
        </p>
      )}
    </section>
  );
}
