"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import {
  conversationCategoryCards,
  getConversationsByCategory,
  type ConversationCategory,
} from "@/data/conversations";
import ConversationCard from "@/components/ConversationCard";

export default function ConversationList() {
  const [selectedCategory, setSelectedCategory] =
    useState<ConversationCategory | null>(null);

  const filtered = useMemo(
    () => getConversationsByCategory(selectedCategory),
    [selectedCategory]
  );

  // 1단계: 카테고리 선택 화면
  if (!selectedCategory) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="mb-8 text-center text-3xl font-bold text-gray-800 sm:text-4xl">
          어떤 상황의 회화를 찾으세요?
        </h1>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {conversationCategoryCards.map((category) => (
            <button
              key={category.key}
              type="button"
              onClick={() => setSelectedCategory(category.key)}
              className="group flex flex-col overflow-hidden bg-brand-light shadow-md transition hover:-translate-y-1 hover:shadow-lg"
            >
              <span aria-hidden className="h-4 w-full bg-white/30 sm:h-5" />
              <span className="relative aspect-[4/3] w-full">
                {category.image && (
                  <Image
                    src={category.image}
                    alt={category.label}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                )}
              </span>
              <span className="flex h-4 w-full items-center justify-end bg-white/30 px-4 text-sm font-bold text-[#5a9fc8] sm:h-5 sm:text-base">
                # {category.label}
              </span>
            </button>
          ))}
        </div>
      </section>
    );
  }

  // 2단계: 선택한 카테고리의 회화 카드 목록
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-baseline gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => setSelectedCategory(null)}
          aria-label="카테고리로 돌아가기"
          title="카테고리로 돌아가기"
          className="shrink-0 translate-y-[0.08em] text-5xl leading-[0.75] text-gray-600 transition hover:text-gray-900 sm:translate-y-[0.1em] sm:text-6xl"
        >
          ‹
        </button>
        <h1 className="text-2xl font-bold leading-none text-gray-600">
          {selectedCategory}
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((phrase) => (
          <ConversationCard key={phrase.id} phrase={phrase} />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="py-12 text-center text-gray-600">
          해당 카테고리의 회화가 없습니다.
        </p>
      )}
    </section>
  );
}
