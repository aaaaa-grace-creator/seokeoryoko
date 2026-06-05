import dynamic from "next/dynamic";
import Footer from "@/components/Footer";
import HeroSection from "@/components/HeroSection";
import Navbar from "@/components/Navbar";
import { buildPageMetadata, SITE_HOME_TITLE } from "@/lib/site-seo";

export const metadata = buildPageMetadata({
  title: SITE_HOME_TITLE,
  description:
    "신카이 마코토 작품 명소부터 시부야·아키하바라·하라주쿠 성지순례 여행지까지. 지역별 카드로 탐색하고 운영 시간·교통·TIP을 확인하세요.",
  path: "/",
});

const DestinationGrid = dynamic(() => import("@/components/DestinationGrid"), {
  loading: () => (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-center text-gray-500">여행지 목록 불러오는 중...</p>
    </section>
  ),
});

export default function HomePage() {
  return (
    <div className="min-h-screen bg-brand-bg">
      <Navbar />
      <HeroSection />
      <DestinationGrid />
      <Footer />
    </div>
  );
}
