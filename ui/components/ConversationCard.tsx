"use client";

import type { ConversationPhrase } from "@/data/conversations";

type ConversationCardProps = {
  phrase: ConversationPhrase;
};

function audioPath(phrase: ConversationPhrase) {
  return phrase.audioUrl ?? `/audio/conversation/${phrase.id}.mp3`;
}

export default function ConversationCard({ phrase }: ConversationCardProps) {
  const displayJapanese = phrase.hiragana
    ? `${phrase.hiragana} (${phrase.japanese})`
    : phrase.japanese;

  const handlePlay = () => {
    const audio = new Audio(audioPath(phrase));
    audio.play().catch(() => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const utterance = new SpeechSynthesisUtterance(phrase.japanese);
        utterance.lang = "ja-JP";
        window.speechSynthesis.speak(utterance);
      }
    });
  };

  return (
    <article className="flex h-full flex-col overflow-hidden bg-brand-light shadow-md transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex flex-1 items-center justify-between gap-3 border-b border-white/40 bg-white/30 px-4 py-3">
        <div className="min-w-0 space-y-1">
          <p className="text-sm leading-relaxed text-gray-800 sm:text-base">
            {displayJapanese}
          </p>
          <p className="text-sm font-semibold leading-relaxed text-[#5a9fc8] sm:text-base">
            {phrase.pronunciation}
          </p>
        </div>
        <button
          type="button"
          onClick={handlePlay}
          aria-label={`${phrase.title} 일본어 발음 듣기`}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-gray-700 bg-white/40 transition hover:bg-white/60"
        >
          <span
            className="ml-0.5 block h-0 w-0 border-y-[6px] border-l-[10px] border-y-transparent border-l-gray-700"
            aria-hidden
          />
        </button>
      </div>

      <p className="mt-auto bg-brand-light px-4 py-3 text-sm font-medium leading-relaxed text-gray-800 sm:text-base">
        {phrase.korean}
      </p>
    </article>
  );
}
