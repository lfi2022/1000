import { Monitor, SlidersHorizontal, Smartphone } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@road-party/ui";
import { BrandMark, brand } from "../features/brand/BrandMark";
import { uiText } from "../i18n/fr";

export function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#050914] text-white">
      <section className="relative mx-auto grid min-h-screen max-w-6xl content-center gap-8 px-5 py-10">
        <div className="pointer-events-none absolute inset-0 -z-0 bg-[radial-gradient(circle_at_15%_20%,rgba(0,213,255,0.22),transparent_24rem),radial-gradient(circle_at_80%_25%,rgba(255,61,46,0.18),transparent_24rem)]" />
        <BrandMark />
        <div className="max-w-3xl">
          <p className="mb-3 text-sm font-black uppercase tracking-normal text-[#00d5ff]">{uiText.familyGame}</p>
          <h1 className="text-5xl font-black leading-none md:text-7xl">{brand.name}</h1>
          <p className="mt-3 text-xl font-black text-[#7cff2f]">{uiText.slogan}</p>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-[#cfe8ff]">{uiText.homePitch}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Link to="/host">
            <Button className="w-full" icon={<Monitor size={18} />}>
              {uiText.createOnTv}
            </Button>
          </Link>
          <Link to="/join">
            <Button className="w-full" variant="secondary" icon={<Smartphone size={18} />}>
              {uiText.join}
            </Button>
          </Link>
          <Link to="/admin">
            <Button className="w-full" variant="ghost" icon={<SlidersHorizontal size={18} />}>
              {uiText.admin}
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
