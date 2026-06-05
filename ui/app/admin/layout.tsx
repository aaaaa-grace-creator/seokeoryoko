import { buildPageMetadata } from "@/lib/site-seo";

export const metadata = buildPageMetadata({
  title: "관리자",
  path: "/admin",
  noIndex: true,
});

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
