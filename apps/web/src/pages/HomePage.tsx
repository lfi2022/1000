import { Monitor, Smartphone, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@road-party/ui";

export function HomePage() {
  return (
    <main className="min-h-screen bg-[#f8f3e8] text-[#3b2a1b]">
      <section className="mx-auto grid min-h-screen max-w-6xl content-center gap-8 px-5 py-12">
        <div className="max-w-3xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-normal text-[#2f8f5b]">Party game familial</p>
          <h1 className="text-5xl font-black leading-none md:text-7xl">Road Party Game</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-[#6d563c]">
            Un plateau TV partage, des smartphones comme mains privees, et une ambiance table de jeu entre amis.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Link to="/host">
            <Button className="w-full" icon={<Monitor size={18} />}>Creer sur TV</Button>
          </Link>
          <Link to="/join">
            <Button className="w-full" variant="secondary" icon={<Smartphone size={18} />}>Rejoindre</Button>
          </Link>
          <Link to="/admin">
            <Button className="w-full" variant="ghost" icon={<SlidersHorizontal size={18} />}>Admin</Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
