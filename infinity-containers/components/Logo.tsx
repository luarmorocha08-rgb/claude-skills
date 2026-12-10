import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/site";

/** Logotipo original da marca (versão para fundos escuros). */
export function Logo({ className = "h-12 w-auto", link = true }: { className?: string; link?: boolean }) {
  const img = (
    <Image src={SITE.logo} alt="Infinity Containers — Soluções sem limites" width={1175} height={770} priority className={className} />
  );
  return link ? <Link href="/" aria-label="Infinity Containers — página inicial" className="shrink-0">{img}</Link> : img;
}
