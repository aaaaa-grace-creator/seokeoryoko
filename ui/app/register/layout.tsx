import { buildPageMetadata } from "@/lib/site-seo";

export const metadata = buildPageMetadata({
  title: "회원가입",
  path: "/register",
  noIndex: true,
});

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
