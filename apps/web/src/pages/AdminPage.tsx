import { variants } from "../features/game/variants";

export function AdminPage() {
  return (
    <main className="min-h-screen bg-[#10141f] px-5 py-8 text-white">
      <section className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold">Admin</h1>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {variants.map((variant) => (
            <article key={variant.mode} className="rounded-md border border-white/10 bg-white/[0.04] p-5">
              <h2 className="text-xl font-semibold capitalize">{variant.mode}</h2>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-300">
                <dt>Joueurs</dt>
                <dd>{variant.minPlayers}-{variant.maxPlayers}</dd>
                <dt>Cartes</dt>
                <dd>{variant.startingCards}</dd>
                <dt>Objectif</dt>
                <dd>{variant.targetDistance} km</dd>
                <dt>Météo</dt>
                <dd>{variant.allowWeatherEvents ? "active" : "inactive"}</dd>
              </dl>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

