import { LINHAS } from "./dados";
import ROTEIRO from "./roteiro.json";

/**
 * As linhas do chip da legenda. O alinhar.py corta a cada 3 palavras / 19 letras, o que às vezes
 * deixa "É OTIMIZAR O / SEU USO" ou "CONVERSAREM ENTRE / SI". Aqui as palavras de cada trecho
 * (um segmento, cortado nas pontuações do roteiro) são redistribuídas para a linha não terminar em
 * artigo ou preposição nem sobrar uma palavra sozinha. Os tempos de cada palavra não mudam.
 */
type Palavra = { w: string; at: number; chave: boolean };
export type Linha = { seg: string; at: number; end: number; palavras: Palavra[] };

const FRACAS = new Set(["a", "o", "as", "os", "e", "de", "da", "do", "das", "dos", "em", "no", "na", "nos", "nas", "um", "uma", "que", "com", "pra", "pro", "por", "ou", "se", "me", "te", "seu", "sua", "seus", "suas", "meu", "minha", "meus", "minhas"]);
/** o chip aguenta 23 letras na tela; acima de 19 já pesa */
const MAX_LETRAS = 23;

const letras = (ps: Palavra[]) => ps.reduce((s, p) => s + p.w.length, 0) + ps.length - 1;

/** divide um trecho em linhas com o menor "custo" (programação dinâmica) */
const divide = (ps: Palavra[]): Palavra[][] => {
  const n = ps.length;
  const melhor = Array<number>(n + 1).fill(Infinity);
  const antes = Array<number>(n + 1).fill(-1);
  melhor[0] = 0;
  for (let j = 1; j <= n; j++) {
    for (let i = Math.max(0, j - 4); i < j; i++) {
      const linha = ps.slice(i, j);
      const l = letras(linha);
      if (l > MAX_LETRAS && linha.length > 1) continue;
      let c = 1.4;
      if (linha.length === 4) c += 0.8;
      if (linha.length === 1 && n > 1) c += 2.5;
      const ultima = linha[linha.length - 1].w.toLowerCase();
      if (j < n && FRACAS.has(ultima)) c += 4;
      if (j < n && ultima === "mais") c += 1.2;
      if (l > 19) c += (l - 19) * 0.5;
      c += Math.abs(l - 13) * 0.08;
      if (melhor[i] + c < melhor[j]) {
        melhor[j] = melhor[i] + c;
        antes[j] = i;
      }
    }
  }
  const out: Palavra[][] = [];
  for (let j = n; j > 0; j = antes[j]) out.unshift(ps.slice(antes[j], j));
  return out;
};

const monta = (): Linha[] => {
  const pal = LINHAS.flatMap((l, li) => l.palavras.map((p, k) => ({ ...p, seg: l.seg, li, ultimaDaLinha: k === l.palavras.length - 1 })));
  const rot = (ROTEIRO.frases as [string, string][][]).flatMap((f) => f.flatMap(([, t]) => t.split(" ").map((w) => /[.,:;!?]$/.test(w))));
  if (rot.length !== pal.length) return LINHAS; // roteiro e tempos fora de sincronia: fica o corte do alinhar
  // trechos: palavras seguidas do mesmo segmento, cortadas depois de cada pontuação
  const trechos: (typeof pal)[] = [];
  pal.forEach((p, k) => {
    const atual = trechos[trechos.length - 1];
    if (!atual || atual[0].seg !== p.seg || rot[k - 1]) trechos.push([p]);
    else atual.push(p);
  });
  const linhas: Linha[] = [];
  for (const t of trechos) {
    for (const grupo of divide(t)) {
      const ult = grupo[grupo.length - 1] as (typeof pal)[number];
      const prox = pal[pal.indexOf(ult) + 1];
      linhas.push({
        seg: ult.seg,
        at: grupo[0].at,
        end: ult.ultimaDaLinha || !prox ? LINHAS[ult.li].end : prox.at,
        palavras: grupo.map(({ w, at, chave }) => ({ w, at, chave })),
      });
    }
  }
  return linhas;
};

export const LINHAS_CHIP = monta();
