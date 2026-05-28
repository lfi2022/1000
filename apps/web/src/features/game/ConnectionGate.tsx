import { RefreshCw } from "lucide-react";
import { Button } from "@road-party/ui";

type ConnectionGateProps = {
  message?: string;
  onRetry: () => void;
};

export function ConnectionGate({ message, onRetry }: ConnectionGateProps) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#10141f] px-5 text-white">
      <section className="w-full max-w-md rounded-md border border-white/10 bg-white/[0.04] p-6">
        <p className="text-sm font-semibold uppercase tracking-normal text-emerald-300">Connexion serveur</p>
        <h1 className="mt-2 text-3xl font-black">Connexion en attente</h1>
        <p className="mt-3 text-slate-300">
          Verifie que le backend tourne et garde cette page ouverte sur la meme adresse reseau que la TV.
        </p>
        {message ? <p className="mt-3 rounded-md bg-rose-500/10 p-3 text-sm text-rose-200">{message}</p> : null}
        <Button className="mt-5 w-full" icon={<RefreshCw size={18} />} onClick={onRetry}>
          Reessayer
        </Button>
      </section>
    </main>
  );
}
