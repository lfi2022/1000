import { Monitor, Smartphone, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@road-party/ui";

export function HomePage() {
  return (
    <main className="min-h-screen bg-[#10141f] text-white">
      <section className="mx-auto grid min-h-screen max-w-6xl content-center gap-8 px-5 py-12">
        <div className="max-w-3xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-normal text-emerald-300">Party game temps réel</p>
          <h1 className="text-5xl font-black leading-none md:text-7xl">Road Party Game</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
            Un plateau TV partagé, des smartphones comme mains privées, et un serveur autoritaire qui valide chaque action.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Link to="/host">
            <Button className="w-full" icon={<Monitor size={18} />}>Créer sur TV</Button>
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

