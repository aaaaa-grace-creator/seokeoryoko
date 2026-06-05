import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ConversationList from "@/components/ConversationList";

import { buildPageMetadata } from "@/lib/site-seo";

export const metadata = buildPageMetadata({
  title: "여행 일본어 회화",
  description:
    "인사, 시장, 식당, 교통, 숙소 등 카테고리별 일본어 회화. 한국어 발음과 뜻을 함께 확인하고 여행 전에 미리 연습하세요.",
  path: "/conversation",
});

export default function ConversationPage() {
  return (
    <div className="min-h-screen bg-brand-bg">
      <Navbar />
      <ConversationList />
      <Footer />
    </div>
  );
}
