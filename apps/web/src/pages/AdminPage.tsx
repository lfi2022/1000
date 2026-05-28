import { BrandMark, brand } from "../features/brand/BrandMark";
import { variants } from "../features/game/variants";

export function AdminPage() {
  return (
    <main className="min-h-screen bg-[#f8f3e8] px-5 py-8 text-[#3b2a1b]">
      <section className="mx-auto max-w-5xl">
        <BrandMark compact className="mb-4" />
        <h1 className="text-3xl font-bold">Admin</h1>
        <p className="mt-2 font-bold text-[#d56b1f]">{brand.slogan}</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {variants.map((variant) => (
            <article key={variant.mode} className="rounded-md border border-[#e4cfa5] bg-[#fff8ea] p-5 shadow-sm">
              <h2 className="text-xl font-semibold capitalize">{variant.mode}</h2>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm text-[#6d563c]">
                <dt>Joueurs</dt>
                <dd>{variant.minPlayers}-{variant.maxPlayers}</dd>
                <dt>Cartes</dt>
                <dd>{variant.startingCards}</dd>
                <dt>Objectif</dt>
                <dd>{variant.targetDistance} km</dd>
                <dt>Meteo</dt>
                <dd>{variant.allowWeatherEvents ? "active" : "inactive"}</dd>
              </dl>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
