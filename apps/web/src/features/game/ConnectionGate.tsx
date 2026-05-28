import { RefreshCw } from "lucide-react";
import { Button } from "@road-party/ui";
import { BrandMark } from "../brand/BrandMark";

type ConnectionGateProps = {
  message?: string;
  onRetry: () => void;
};

export function ConnectionGate({ message, onRetry }: ConnectionGateProps) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f8f3e8] px-5 text-[#3b2a1b]">
      <section className="w-full max-w-md rounded-md border border-[#e4cfa5] bg-[#fff8ea] p-6 shadow-sm">
        <BrandMark compact className="mb-4" />
        <p className="text-sm font-semibold uppercase tracking-normal text-[#2f8f5b]">Connexion serveur</p>
        <h1 className="mt-2 text-3xl font-black">Connexion en attente</h1>
        <p className="mt-3 text-[#6d563c]">
          Verifie que le backend tourne et garde cette page ouverte sur la meme adresse reseau que la TV.
        </p>
        {message ? <p className="mt-3 rounded-md bg-[#ffe1dc] p-3 text-sm text-[#8f2f25]">{message}</p> : null}
        <Button className="mt-5 w-full" icon={<RefreshCw size={18} />} onClick={onRetry}>
          Reessayer
        </Button>
      </section>
    </main>
  );
}
