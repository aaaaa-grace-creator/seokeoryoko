import { buildPageMetadata } from "@/lib/site-seo";

export const metadata = buildPageMetadata({
  title: "프로필",
  path: "/profile",
  noIndex: true,
});

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return children;
}
