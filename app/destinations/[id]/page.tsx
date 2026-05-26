import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { destinations, getDestinationById } from "@/data/destinations";

interface PageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return destinations.map((d) => ({ id: d.id }));
}

export default async function DestinationDetailPage({ params }: PageProps) {
  const { id } = await params;
  const place = getDestinationById(id);

  if (!place) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-brand-bg px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <article className="overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-brand-decor/60">
          <div className="relative aspect-[16/10] w-full">
            <Image
              src={place.image}
              alt={place.name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 672px"
              className="object-cover"
            />
          </div>

          <div className="space-y-4 p-6 sm:p-8">
            <span className="inline-block rounded-full bg-brand-light/50 px-3 py-1 text-xs font-medium text-gray-700">
              {place.region}
            </span>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              {place.name}
            </h1>
            <p className="leading-relaxed text-gray-600">{place.description}</p>
          </div>
        </article>

        <div className="mt-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full bg-brand-point px-8 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-brand-point/90"
          >
            메인으로 돌아가기
          </Link>
        </div>
      </div>
    </div>
  );
}
