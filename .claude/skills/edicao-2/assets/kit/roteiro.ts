import { BLOCOS, CENAS as LISTA } from "./dados";

/**
 * As cenas do reel, na ordem (vêm do roteiro.json, pelo alinhar.py). Cada cena cobre um ou mais
 * segmentos da narração. Neste reel o campo `faixa` guarda o MODO da tela: "cartao" ou "cheia".
 */
export type DefCena = { id: string; segs: string[]; mundo: "3d" | "papel"; faixa: string };

export const CENAS: DefCena[] = LISTA;

export const tempoCena = (c: DefCena) => {
  const ini = BLOCOS[c.segs[0]][0];
  const fim = BLOCOS[c.segs[c.segs.length - 1]][1];
  return { ini, fim, dur: fim - ini };
};
