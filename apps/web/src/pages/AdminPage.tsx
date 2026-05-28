import { BrandMark, brand } from "../features/brand/BrandMark";
import { variants } from "../features/game/variants";
import { uiText, variantLabel } from "../i18n/fr";

export function AdminPage() {
  return (
    <main className="min-h-screen bg-[#050914] px-5 py-8 text-white">
      <section className="mx-auto max-w-5xl">
        <BrandMark compact className="mb-4" />
        <h1 className="text-3xl font-bold">{uiText.admin}</h1>
        <p className="mt-2 font-bold text-[#7cff2f]">{brand.slogan}</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {variants.map((variant) => (
            <article key={variant.mode} className="rounded-md border border-[#2b7cff]/60 bg-[#101a31] p-5 shadow-[0_0_24px_rgba(0,213,255,0.14)]">
              <h2 className="text-xl font-semibold capitalize">{variantLabel[variant.mode]}</h2>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm text-[#cfe8ff]">
                <dt>{uiText.players}</dt>
                <dd>{variant.minPlayers}-{variant.maxPlayers}</dd>
                <dt>{uiText.cards}</dt>
                <dd>{variant.startingCards}</dd>
                <dt>{uiText.objective}</dt>
                <dd>{variant.targetDistance} km</dd>
              </dl>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
