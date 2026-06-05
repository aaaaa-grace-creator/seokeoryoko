import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DestinationDetailBody from "@/components/DestinationDetailBody";
import { destinations, getDestinationById } from "@/data/destinations";
import { destinationBackHref } from "@/lib/destination-nav";
import { buildPageMetadata } from "@/lib/site-seo";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
}

export function generateStaticParams() {
  return destinations.map((d) => ({ id: d.id }));
}

function destinationSummary(description: string, maxLen = 155): string {
  const line = description
    .split("\n")
    .map((s) => s.trim())
    .find(Boolean);
  if (!line) return "일본 성지순례·여행지 상세 정보.";
  return line.length <= maxLen ? line : `${line.slice(0, maxLen - 1)}…`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const place = getDestinationById(id);
  if (!place) {
    return buildPageMetadata({ title: "여행지를 찾을 수 없음", noIndex: true });
  }

  return buildPageMetadata({
    title: `${place.name} (${place.region})`,
    description: `${place.region} ${place.name} — ${destinationSummary(place.description)}`,
    path: `/destinations/${place.id}`,
  });
}

type SectionKey = "운영 시간" | "교통" | "TIP";

function parseDescription(description: string): {
  intro: string[];
  sections: Partial<Record<SectionKey, string[]>>;
} {
  const lines = description
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const sections: Partial<Record<SectionKey, string[]>> = {};
  const intro: string[] = [];
  let current: SectionKey | null = null;

  for (const line of lines) {
    if (
      line.startsWith("운영 시간") ||
      line.startsWith("영업 시간") ||
      line.startsWith("휴무일")
    ) {
      current = "운영 시간";
      sections[current] = [...(sections[current] ?? []), line];
      continue;
    }

    if (
      line.startsWith("교통") ||
      line.startsWith("교통/편의") ||
      line.startsWith("동선") ||
      line.includes("역")
    ) {
      current = "교통";
      sections[current] = [...(sections[current] ?? []), line];
      continue;
    }

    if (line.toUpperCase().startsWith("TIP")) {
      current = "TIP";
      sections[current] = [...(sections[current] ?? []), line];
      continue;
    }

    if (current) {
      sections[current] = [...(sections[current] ?? []), line];
    } else {
      intro.push(line);
    }
  }

  return { intro, sections };
}

export default async function DestinationDetailPage({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const { from } = await searchParams;
  const backHref = destinationBackHref(from);
  const place = getDestinationById(id);

  if (!place) {
    notFound();
  }

  const { intro, sections } = parseDescription(place.description);

  return (
    <div className="min-h-screen bg-brand-bg">
      <Navbar />

      <main className="flex justify-center px-4 py-12 sm:px-6 lg:px-8">
        <DestinationDetailBody
          region={place.region}
          name={place.name}
          placeId={place.id}
          intro={intro.join("\n")}
          image={place.image}
          images={place.images && place.images.length > 1 ? place.images : undefined}
          sections={sections}
          backHref={backHref}
        />
      </main>

      <Footer />
    </div>
  );
}
