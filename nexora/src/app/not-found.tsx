import Link from "next/link";
import { NotFoundMascot } from "./not-found-mascot";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <NotFoundMascot />
        <p className="mt-4 font-mono text-sm text-neon">404</p>
        <h1 className="mt-1 font-display text-2xl font-semibold">Esta página não existe</h1>
        <p className="mt-2 text-sm text-fg-muted">O endereço pode ter mudado ou o registro foi removido.</p>
        <Link href="/dashboard" className="mt-6 inline-flex h-10 items-center rounded-xl bg-neon px-5 text-sm font-semibold text-ink">
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}
