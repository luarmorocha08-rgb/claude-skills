import Link from "next/link";
import { InfinityMark } from "@/components/InfinityMark";

export default function NotFound() {
  return (
    <section className="grid min-h-[80vh] place-items-center bg-navy px-6 pt-24 text-center text-white">
      <div>
        <InfinityMark className="mx-auto w-48 text-white" />
        <h1 className="mt-6 font-display text-4xl font-extrabold uppercase text-white">Página não encontrada</h1>
        <p className="mt-3 text-white/70">O conteúdo que você procura não está aqui — mas as possibilidades continuam sem limites.</p>
        <Link href="/" className="btn-primary mt-8">Voltar ao início</Link>
      </div>
    </section>
  );
}
