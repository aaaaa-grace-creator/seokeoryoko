import Image from "next/image";

/** 홈 메인 히어로 — 16:9 동일 크기 레이어 (배경·로고·캐릭터) */
export default function HeroSection() {
  return (
    <section
      aria-label="서커료코 메인 배너"
      className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl bg-[#c8dff0] shadow-md ring-1 ring-brand-decor/40">
        <Image
          src="/hero-bg.png"
          alt="벚꽃과 일본 전통 거리가 어우러진 서커료코 히어로 배경"
          fill
          priority
          sizes="(max-width: 1280px) 100vw, 1280px"
          className="object-cover object-center"
        />
        <div className="hero-title-in pointer-events-none absolute inset-0 z-10">
          <div className="hero-float relative h-full w-full">
            <Image
              src="/hero-title.png"
              alt="Seoker Ryoko 로고"
              fill
              unoptimized
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover object-center"
            />
          </div>
        </div>
        <div className="hero-char-in pointer-events-none absolute inset-0 z-20">
          <Image
            src="/hero-character.png"
            alt="서커료코 안내 캐릭터"
            fill
            unoptimized
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover object-center"
          />
        </div>
      </div>
    </section>
  );
}
