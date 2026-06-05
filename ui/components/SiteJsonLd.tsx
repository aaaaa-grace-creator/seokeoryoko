import { getSiteUrl, DEFAULT_DESCRIPTION, SITE_NAME } from "@/lib/site-seo";

/** Google 등 검색엔진이 사이트 성격을 파악하기 위한 구조화 데이터 */
export default function SiteJsonLd() {
  const siteUrl = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    url: siteUrl,
    inLanguage: "ko-KR",
    about: {
      "@type": "Thing",
      name: "일본 성지순례·서브컬처 여행",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
