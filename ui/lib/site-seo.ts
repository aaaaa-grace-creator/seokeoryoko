import type { Metadata } from "next";

/** 배포 도메인 (예: https://seoker-ryoko.example.com). 미설정 시 Vercel URL 또는 localhost */
export function getSiteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/$/, "")}`;
  return "http://localhost:3000";
}

export const SITE_NAME = "서커료코";
export const SITE_NAME_EN = "Seoker-Ryoko";
export const SITE_HOME_TITLE = `${SITE_NAME} — 일본 여행 가이드`;

export const DEFAULT_DESCRIPTION =
  "서브컬처·애니메이션 팬을 위한 일본 여행 가이드. 시부야·신주쿠·아키하바라·하라주쿠 등 성지순례 여행지 정보, 여행 일본어 회화, 커뮤니티를 한곳에서 만나보세요.";

export const DEFAULT_KEYWORDS = [
  "서커료코",
  "Seoker-Ryoko",
  "일본 여행",
  "성지순례",
  "애니 여행",
  "일본 여행 가이드",
  "시부야",
  "아키하바라",
  "하라주쿠",
  "일본어 회화",
  "여행 일본어",
];

type PageMetaOptions = {
  title: string;
  description?: string;
  path?: string;
  noIndex?: boolean;
};

export function buildPageMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "",
  noIndex = false,
}: PageMetaOptions): Metadata {
  const siteUrl = getSiteUrl();
  const canonical = path ? `${siteUrl}${path.startsWith("/") ? path : `/${path}`}` : siteUrl;
  const fullTitle =
    title === SITE_NAME || title.includes(SITE_NAME)
      ? title
      : `${title} | ${SITE_NAME}`;

  return {
    title: fullTitle,
    description,
    keywords: DEFAULT_KEYWORDS,
    alternates: { canonical },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      type: "website",
      locale: "ko_KR",
      url: canonical,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      images: [
        {
          url: `${siteUrl}/hero.png`,
          width: 1200,
          height: 630,
          alt: SITE_HOME_TITLE,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [`${siteUrl}/hero.png`],
    },
  };
}

export const rootMetadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  ...buildPageMetadata({
    title: SITE_HOME_TITLE,
    description: DEFAULT_DESCRIPTION,
    path: "/",
  }),
  applicationName: SITE_NAME,
  authors: [{ name: "서커료코 (운산고 공명프로젝트)" }],
  category: "travel",
};
