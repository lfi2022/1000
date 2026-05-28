import { Monitor, SlidersHorizontal, Smartphone } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@road-party/ui";
import { BrandMark, brand } from "../features/brand/BrandMark";

export function HomePage() {
  return (
    <main className="min-h-screen bg-[#f8f3e8] text-[#3b2a1b]">
      <section className="mx-auto grid min-h-screen max-w-6xl content-center gap-8 px-5 py-10">
        <BrandMark />
        <div className="max-w-3xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-normal text-[#2f8f5b]">Party game familial</p>
          <h1 className="text-5xl font-black leading-none md:text-7xl">{brand.name}</h1>
          <p className="mt-3 text-xl font-black text-[#d56b1f]">{brand.slogan}</p>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-[#6d563c]">
            Un jeu de course et sabotage pour TV et smartphones, pense pour une table de famille ou une soiree entre potes.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Link to="/host">
            <Button className="w-full" icon={<Monitor size={18} />}>
              Creer sur TV
            </Button>
          </Link>
          <Link to="/join">
            <Button className="w-full" variant="secondary" icon={<Smartphone size={18} />}>
              Rejoindre
            </Button>
          </Link>
          <Link to="/admin">
            <Button className="w-full" variant="ghost" icon={<SlidersHorizontal size={18} />}>
              Admin
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
