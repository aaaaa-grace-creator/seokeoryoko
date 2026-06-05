import { buildPageMetadata } from "@/lib/site-seo";

export const metadata = buildPageMetadata({
  title: "Q & A",
  description:
    "서커료코 이용 FAQ와 문의. 회원가입, 좋아요, 회화, 커뮤니티 등 자주 묻는 질문을 확인하세요.",
  path: "/qna",
});

export default function QnaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
