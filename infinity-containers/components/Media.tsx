import Image from "next/image";
import { ContainerArt } from "./ContainerArt";
import type { ArtKind } from "@/lib/types";

/** Exibe a fotografia cadastrada ou, na ausência dela, a ilustração do modelo. */
export function Media({
  src, art, alt, className = "", sizes = "(max-width: 768px) 100vw, 33vw", priority,
}: { src?: string | null; art?: ArtKind | null; alt: string; className?: string; sizes?: string; priority?: boolean }) {
  if (src) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }
  return (
    <div className={`relative overflow-hidden bg-mist ${className}`}>
      <ContainerArt kind={art ?? "dry20"} label={alt} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
