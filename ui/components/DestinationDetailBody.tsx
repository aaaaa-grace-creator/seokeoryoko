"use client";

import { useState } from "react";
import Image from "next/image";
import DestinationActivityActions from "@/components/DestinationActivityActions";
import DestinationBackButton from "@/components/DestinationBackButton";

type SectionKey = "운영 시간" | "교통" | "TIP";

type Props = {
  region: string;
  name: string;
  placeId: string;
  intro: string;
  image: string;
  images?: string[];
  sections: Partial<Record<SectionKey, string[]>>;
  backHref: string;
};

const SECTION_ORDER: SectionKey[] = ["운영 시간", "교통", "TIP"];

function sectionGridClass(count: number): string {
  if (count <= 1) return "grid-cols-1";
  if (count === 2) return "grid-cols-2";
  return "grid-cols-3";
}

export default function DestinationDetailBody({
  region,
  name,
  placeId,
  intro,
  image,
  images,
  sections,
  backHref,
}: Props) {
  const slides = images && images.length > 1 ? images : [image];
  const hasMultiple = slides.length > 1;
  const [index, setIndex] = useState(0);

  const goPrev = () => {
    setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setIndex((prev) => (prev + 1) % slides.length);
  };

  const activeSections = SECTION_ORDER.filter((key) => sections[key]?.length);
  const sectionCount = activeSections.length;

  return (
    <div className="relative mx-auto w-full max-w-3xl">
      <DestinationBackButton fallbackHref={backHref} />

      <div className="w-full overflow-hidden shadow-lg ring-1 ring-brand-decor/60">
        <div className="space-y-3 bg-white px-5 py-5 sm:px-6 sm:py-6">
          <span className="inline-block rounded-full bg-brand-light/50 px-3 py-1 text-xs font-medium text-gray-700">
            {region}
          </span>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">{name}</h1>
          <DestinationActivityActions placeId={placeId} />
          {(intro || hasMultiple) && (
            <div className="flex items-start justify-between gap-3 pt-1">
              {intro ? (
                <p className="min-w-0 flex-1 whitespace-pre-line text-base leading-relaxed text-gray-700 sm:text-lg">
                  {intro}
                </p>
              ) : (
                <div className="flex-1" />
              )}
              {hasMultiple && (
                <div className="flex shrink-0 items-center gap-1 text-gray-500">
                  <button
                    type="button"
                    onClick={goPrev}
                    className="px-1 text-4xl leading-none transition hover:text-gray-800"
                    aria-label="이전 이미지"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    className="px-1 text-4xl leading-none transition hover:text-gray-800"
                    aria-label="다음 이미지"
                  >
                    ›
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="relative aspect-[1.618/1] w-full border-t border-brand-decor/60">
          <Image
            src={slides[index]}
            alt={name}
            fill
            priority={index === 0}
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
          />
        </div>

        {sectionCount > 0 && (
          <div
            className={`grid border-t border-brand-decor/60 bg-white ${sectionGridClass(sectionCount)}`}
          >
            {activeSections.map((key) => (
              <div key={key} className="min-w-0 px-3 py-4 sm:px-4 sm:py-5">
                <h2 className="mb-2 text-sm font-semibold text-gray-900 sm:text-base">
                  {key}
                </h2>
                <p className="whitespace-pre-line text-xs leading-relaxed text-gray-700 sm:text-sm">
                  {sections[key]?.join("\n")}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
