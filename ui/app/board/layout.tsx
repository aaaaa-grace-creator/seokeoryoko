import { buildPageMetadata } from "@/lib/site-seo";

export const metadata = buildPageMetadata({
  title: "커뮤니티",
  description:
    "일본 여행·성지순례 후기와 정보를 나누는 커뮤니티. 여행지 경험, 팁, 질문을 자유롭게 공유하세요.",
  path: "/board",
});

export default function BoardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
