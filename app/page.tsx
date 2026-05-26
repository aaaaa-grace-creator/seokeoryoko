import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DestinationGrid from "@/components/DestinationGrid";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?w=1920&q=85";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-brand-bg">
      <Navbar />

      <div className="relative h-[40vh] min-h-[240px] w-full sm:h-[50vh] md:h-[55vh] lg:h-[60vh]">
        <Image
          src={HERO_IMAGE}
          alt="일본 풍경"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-bg/40 to-transparent" />
      </div>

      <DestinationGrid />
      <Footer />
    </div>
  );
}
