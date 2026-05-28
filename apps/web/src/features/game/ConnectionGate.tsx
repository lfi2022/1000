import { RefreshCw } from "lucide-react";
import { Button } from "@road-party/ui";
import { BrandMark } from "../brand/BrandMark";

type ConnectionGateProps = {
  message?: string;
  onRetry: () => void;
};

export function ConnectionGate({ message, onRetry }: ConnectionGateProps) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#050914] px-5 text-white">
      <section className="w-full max-w-md rounded-md border border-[#2b7cff]/60 bg-[#101a31] p-6 shadow-[0_0_24px_rgba(0,213,255,0.16)]">
        <BrandMark compact className="mb-4" />
        <p className="text-sm font-semibold uppercase tracking-normal text-[#00d5ff]">Connexion serveur</p>
        <h1 className="mt-2 text-3xl font-black">Connexion en attente</h1>
        <p className="mt-3 text-[#cfe8ff]">
          Vérifie que le backend tourne et garde cette page ouverte sur la même adresse réseau que la TV.
        </p>
        {message ? <p className="mt-3 rounded-md bg-[#351014] p-3 text-sm text-[#ff8c84]">{message}</p> : null}
        <Button className="mt-5 w-full" icon={<RefreshCw size={18} />} onClick={onRetry}>
          Réessayer
        </Button>
      </section>
    </main>
  );
}
