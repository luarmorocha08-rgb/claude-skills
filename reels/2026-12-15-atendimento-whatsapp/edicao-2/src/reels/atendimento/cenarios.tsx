import React from "react";
import { FT, rnd } from "./base";
import { CANECA, PLANTA, Px, Q, Sprite, celulas, Estrela } from "./pixel";

/**
 * Os cenários em pixel (fundos), desenhados em células de 6 px no cartão de 900 × 440
 * (150 × 74 células) ou no cartão alto de 900 × 1090 (150 × 182 células).
 */

/* ---------------------------- a praça à noite ---------------------------- */

const PREDIOS = [
  { x: -2, w: 22, topo: 20, cor: "#2F7F8F" },
  { x: 20, w: 20, topo: 16, cor: "#4566A8" },
  { x: 40, w: 22, topo: 22, cor: "#2E8A7E" },
  { x: 62, w: 20, topo: 18, cor: "#4F6FB0" },
  { x: 82, w: 24, topo: 15, cor: "#3B8BA0" },
  { x: 106, w: 20, topo: 20, cor: "#5A78B8" },
  { x: 126, w: 26, topo: 17, cor: "#2F7F8F" },
];

export const Cidade: React.FC<{ f: number; altura?: number }> = ({ f, altura = 74 }) => {
  const chao = altura - 20;
  const ceu = ["#0B2F52", "#0E3C63", "#124B72", "#175B80", "#1C6C8C", "#227E98"];
  return (
    <Px w={150} h={altura} cel={6}>
      {ceu.map((c, i) => (
        <Q key={c} x={0} y={i * 4} w={150} h={4} c={c} />
      ))}
      <Q x={0} y={24} w={150} h={chao - 24} c="#227E98" />
      {/* estrelas piscando */}
      {Array.from({ length: 26 }, (_, i) => (
        <Q key={i} x={Math.floor(rnd(i) * 150)} y={Math.floor(rnd(i + 50) * 16)} c="#FFFFFF" o={0.35 + 0.5 * ((Math.floor(f / 8) + i) % 3 === 0 ? 1 : 0.3)} />
      ))}
      {/* nuvens */}
      {[
        [6, 13],
        [112, 11],
      ].map(([cx, cy], k) => (
        <g key={k} transform={`translate(${cx + ((f * 0.04) % 4)} ${cy})`}>
          {celulas(["....wwww......", "..wwwwwwww..ww", "wwwwwwwwwwwwww", ".llllllllllll."], { w: "#7FCFDC", l: "#5AB3C6" })}
        </g>
      ))}
      {PREDIOS.map((p, k) => (
        <g key={k}>
          {/* telhado e chaminé */}
          <Q x={p.x + 3} y={p.topo - 3} w={2} h={3} c="#1B2C44" />
          <Q x={p.x} y={p.topo} w={p.w} h={2} c="#22385A" />
          <Q x={p.x} y={p.topo + 2} w={p.w} h={chao - p.topo - 2} c={p.cor} />
          <Q x={p.x} y={p.topo + 2} w={1} h={chao - p.topo - 2} c="#000" o={0.15} />
          {/* janelas acesas */}
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((cIdx) => {
              const jx = p.x + 3 + cIdx * Math.floor((p.w - 4) / 3);
              const jy = p.topo + 5 + r * 9;
              if (jy + 5 > chao - 7) return null;
              const acesa = rnd(k * 9 + r * 3 + cIdx) > 0.18;
              return (
                <g key={`${r}${cIdx}`}>
                  <Q x={jx - 1} y={jy - 1} w={5} h={6} c="#1C2B40" />
                  <Q x={jx} y={jy} w={3} h={4} c={acesa ? "#F5B942" : "#33507A"} />
                  {acesa ? <Q x={jx} y={jy} w={1} h={4} c="#FFE29A" /> : null}
                  <Q x={jx - 1} y={jy + 5} w={5} h={1} c="#4FA35A" />
                </g>
              );
            })
          )}
          {/* porta */}
          <Q x={p.x + Math.floor(p.w / 2) - 2} y={chao - 7} w={5} h={7} c="#1C2B40" />
          <Q x={p.x + Math.floor(p.w / 2) - 1} y={chao - 6} w={3} h={6} c="#2C4A66" />
        </g>
      ))}
      {/* calçamento */}
      <Q x={0} y={chao} w={150} h={altura - chao} c="#34507E" />
      {Array.from({ length: Math.ceil((altura - chao) / 2) }, (_, r) =>
        Array.from({ length: 38 }, (_, k) => <Q key={`${r}-${k}`} x={k * 4 + (r % 2) * 2} y={chao + r * 2} w={3} h={1} c={rnd(r * 40 + k) > 0.5 ? "#4A69A0" : "#3F5C91"} />)
      )}
    </Px>
  );
};

/** o caixote da atualização (em px: canto de cima à esquerda em x, y; largura l) */
export const Caixote: React.FC<{ x: number; y: number; l: number; versao: string; progresso: number; aberto?: boolean }> = ({ x, y, l, versao, progresso, aberto }) => {
  const c = l / 80;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: l, height: 46 * c }}>
      <Px w={80} h={46} cel={c}>
        {/* lateral em perspectiva */}
        {Array.from({ length: 8 }, (_, i) => (
          <Q key={i} x={i} y={6 - Math.floor(i * 0.75)} w={1} h={40} c="#D2C29C" />
        ))}
        <Q x={0} y={6} w={8} h={40} c="#CDBB92" o={0.5} />
        {/* tampa */}
        {aberto ? <Q x={8} y={0} w={72} h={2} c="#B8A47C" /> : <Q x={8} y={0} w={72} h={6} c="#F6EEDC" />}
        {/* frente de tábuas */}
        <Q x={8} y={6} w={72} h={40} c="#EFE4CC" />
        {[13, 20, 27, 34, 41].map((k) => (
          <Q key={k} x={8} y={k} w={72} h={1} c="#D8C7A3" />
        ))}
        {/* cantoneiras de metal com rebites */}
        {[
          [8, 6],
          [74, 6],
          [8, 40],
          [74, 40],
        ].map(([cx, cy], i) => (
          <g key={i}>
            <Q x={cx} y={cy} w={6} h={6} c="#3A3A44" />
            <Q x={cx + 1} y={cy + 1} w={1} h={1} c="#9A9AA6" />
            <Q x={cx + 4} y={cy + 4} w={1} h={1} c="#9A9AA6" />
          </g>
        ))}
        <Q x={8} y={12} w={2} h={28} c="#3A3A44" />
        <Q x={78} y={12} w={2} h={28} c="#3A3A44" />
        {aberto ? <Q x={10} y={6} w={68} h={10} c="#5E4A2E" /> : null}
        {/* barra de download */}
        <Q x={42} y={26} w={33} h={10} c="#1B1A19" />
        <Q x={43} y={27} w={31} h={8} c="#123B2A" />
        <Q x={45} y={28} w={1} h={4} c="#5CF0A0" />
        <Q x={44} y={31} w={3} h={1} c="#5CF0A0" />
        <Q x={44} y={33} w={3} h={1} c="#5CF0A0" />
        {Array.from({ length: 11 }, (_, i) => (
          <Q key={i} x={50 + i * 2} y={28} w={1} h={6} c={i / 11 < progresso ? "#5CF0A0" : "#245C44"} />
        ))}
      </Px>
      <div style={{ position: "absolute", left: 42 * c, top: 12 * c, fontFamily: FT.jersey, fontSize: 13 * c, color: "#1B1A19", lineHeight: 1 }}>{versao}</div>
      <Estrela x={24 * c} y={28 * c} tam={22 * c} />
    </div>
  );
};

/* ---------------------------- gente ---------------------------- */

const PESSOA = [
  "..hhhh..",
  ".hhhhhh.",
  ".hssssh.",
  ".sesses.",
  ".ssssss.",
  "..ssss..",
  ".cccccc.",
  "cccccccc",
  "sccccccs",
  "sccccccs",
  ".cccccc.",
  ".pp..pp.",
  ".pp..pp.",
  ".kk..kk.",
];

export const Pessoa: React.FC<{ x: number; y: number; cel?: number; cabelo: string; pele: string; roupa: string; calca?: string }> = ({ x, y, cel = 7, cabelo, pele, roupa, calca = "#3A4A6B" }) => (
  <Sprite mapa={PESSOA} cores={{ h: cabelo, s: pele, e: "#1B1A19", c: roupa, p: calca, k: "#2A2A2D" }} cel={cel} x={x} y={y} />
);

export const Duvida: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 40, height: 40, transform: `translate(-50%, -100%) scale(${s})`, transformOrigin: "50% 100%", background: "#FFFFFF", border: "4px solid #1B1A19", fontFamily: FT.pixel, fontWeight: 700, fontSize: 30, color: "#1B1A19", display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>
    ?
  </div>
);

/* ---------------------------- a sala com a estante ---------------------------- */

/** parede creme com janela, planta e o móvel de madeira; `prateleiras` = quantas tábuas */
export const Sala: React.FC<{ altura?: number }> = ({ altura = 74 }) => (
  <Px w={150} h={altura} cel={6}>
    <Q x={0} y={0} w={150} h={altura} c="#F4E3BF" />
    {Array.from({ length: 30 }, (_, k) => (
      <Q key={k} x={k * 5 + 2} y={0} w={1} h={altura - 14} c="#EBD5A8" />
    ))}
    {/* janela com luz */}
    <Q x={4} y={8} w={22} h={30} c="#C98B4E" />
    <Q x={6} y={10} w={18} h={26} c="#BFE6F2" />
    <Q x={14} y={10} w={2} h={26} c="#C98B4E" />
    <Q x={6} y={22} w={18} h={2} c="#C98B4E" />
    <Q x={6} y={10} w={4} h={26} c="#FFFFFF" o={0.35} />
    {/* rodapé e chão */}
    <Q x={0} y={altura - 14} w={150} h={2} c="#B5784A" />
    <Q x={0} y={altura - 12} w={150} h={12} c="#C98B4E" />
    {Array.from({ length: 6 }, (_, k) => (
      <Q key={k} x={k * 26 + 4} y={altura - 12} w={1} h={12} c="#B5784A" />
    ))}
    {/* planta */}
    <g transform={`translate(4 ${altura - 23})`}>{celulas(PLANTA.mapa, PLANTA.cores)}</g>
    {/* luminária à direita */}
    <Q x={141} y={altura - 34} w={6} h={4} c="#F2C230" />
    <Q x={143} y={altura - 30} w={1} h={16} c="#7A4A26" />
  </Px>
);

/** o móvel/estante: (x, y) = canto de cima à esquerda em px; w, h em px */
export const Estante: React.FC<{ x: number; y: number; w: number; h: number; tabuas?: number }> = ({ x, y, w, h, tabuas = 1 }) => {
  const c = 6;
  const cw = Math.round(w / c);
  const ch = Math.round(h / c);
  return (
    <Px w={cw} h={ch} cel={c} x={x} y={y}>
      <Q x={0} y={0} w={cw} h={3} c="#8B5A2B" />
      <Q x={0} y={0} w={cw} h={1} c="#B5784A" />
      <Q x={1} y={3} w={2} h={ch - 3} c="#7A4A26" />
      <Q x={cw - 3} y={3} w={2} h={ch - 3} c="#7A4A26" />
      <Q x={3} y={3} w={cw - 6} h={ch - 5} c="#5E3A1E" />
      {Array.from({ length: tabuas }, (_, k) => {
        const ty = 3 + Math.round(((ch - 5) * (k + 1)) / (tabuas + 1));
        return <Q key={k} x={3} y={ty} w={cw - 6} h={2} c="#8B5A2B" />;
      })}
      <Q x={0} y={ch - 2} w={cw} h={2} c="#8B5A2B" />
    </Px>
  );
};

/* ---------------------------- a mesa (parede listrada + tampo de madeira) ---------------------------- */

export const Mesa: React.FC<{ altura?: number; caneca?: boolean; planta?: boolean }> = ({ altura = 74, caneca = true, planta = true }) => (
  <Px w={150} h={altura} cel={6}>
    <Q x={0} y={0} w={150} h={altura} c="#F3E6CC" />
    {Array.from({ length: 38 }, (_, k) => (
      <Q key={k} x={k * 4} y={0} w={2} h={altura - 20} c="#EBDABA" />
    ))}
    <Q x={0} y={altura - 21} w={150} h={3} c="#B5784A" />
    <Q x={0} y={altura - 18} w={150} h={18} c="#C98B4E" />
    <Q x={0} y={altura - 18} w={150} h={1} c="#E0A86C" />
    {caneca ? <g transform={`translate(16 ${altura - 27})`}>{celulas(CANECA.mapa, CANECA.cores)}</g> : null}
    {planta ? <g transform={`translate(128 ${altura - 30})`}>{celulas(PLANTA.mapa, PLANTA.cores)}</g> : null}
  </Px>
);

/** monitorzinho em pixel com um título (para as mesas dos caranguejos); (x, y) = canto, l = largura em px */
export const Monitor: React.FC<{ x: number; y: number; l: number; titulo: string; linhas: string[] }> = ({ x, y, l, titulo, linhas }) => (
  <div style={{ position: "absolute", left: x, top: y, width: l }}>
    <div style={{ background: "#1B1A19", padding: 7, borderRadius: 4 }}>
      <div style={{ background: "#F7F4EC", height: l * 0.62, padding: "8px 10px", fontFamily: FT.pixel, color: "#1B1A19", overflow: "hidden" }}>
        <div style={{ fontSize: l * 0.1, fontWeight: 700, borderBottom: "3px solid #1B1A19", paddingBottom: 4, marginBottom: 6 }}>{titulo}</div>
        {linhas.map((t) => (
          <div key={t} style={{ fontSize: l * 0.075, lineHeight: 1.25, whiteSpace: "nowrap" }}>
            {t}
          </div>
        ))}
      </div>
    </div>
    <div style={{ width: l * 0.12, height: l * 0.08, background: "#1B1A19", margin: "0 auto" }} />
    <div style={{ width: l * 0.4, height: 8, background: "#1B1A19", margin: "0 auto" }} />
  </div>
);

/* ---------------------------- o escritório (cartão alto) ---------------------------- */

export const Escritorio: React.FC<{ f: number; porta: number }> = ({ f, porta }) => (
  <Px w={150} h={182} cel={6}>
    {/* papel de parede com losangos */}
    <Q x={0} y={0} w={150} h={78} c="#F3DDB0" />
    {Array.from({ length: 8 }, (_, r) =>
      Array.from({ length: 11 }, (_, k) => <Q key={`${r}-${k}`} x={k * 14 + (r % 2) * 7 + 5} y={r * 10 + 4} w={1} h={1} c="#E2C590" />)
    )}
    <Q x={0} y={76} w={150} h={2} c="#7A4A26" />
    {/* relógio */}
    <Q x={34} y={26} w={14} h={14} c="#1B1A19" />
    <Q x={35} y={27} w={12} h={12} c="#FFFFFF" />
    <Q x={40} y={29} w={1} h={5} c="#1B1A19" />
    <Q x={40} y={33} w={4} h={1} c="#D23B3B" />
    {/* porta */}
    <Q x={62} y={41} w={26} h={37} c="#7A4A26" />
    <Q x={65} y={44} w={20} h={34} c={porta > 0 ? "#2B2733" : "#A8683C"} />
    {porta > 0 ? <Q x={65} y={44} w={Math.round(4 * (1 - porta)) + 1} h={34} c="#A8683C" /> : <Q x={82} y={60} w={1} h={2} c="#F2C230" />}
    {/* chão xadrez azul */}
    <Q x={0} y={78} w={150} h={104} c="#5B6A93" />
    {Array.from({ length: 9 }, (_, r) =>
      Array.from({ length: 13 }, (_, k) => ((r + k) % 2 ? <Q key={`${r}-${k}`} x={k * 12} y={78 + r * 12} w={12} h={12} c="#55638A" /> : null))
    )}
    {/* mesas */}
    {[7, 98].map((mx) => (
      <g key={mx}>
        <Q x={mx} y={82} w={45} h={4} c="#E0A86C" />
        <Q x={mx} y={86} w={45} h={14} c="#B5784A" />
        <Q x={mx + 28} y={90} w={14} h={3} c="#8B5A2B" />
        <Q x={mx + 28} y={95} w={14} h={3} c="#8B5A2B" />
        <Q x={mx + 33} y={91} w={4} h={1} c="#F2C230" />
        <Q x={mx + 33} y={96} w={4} h={1} c="#F2C230" />
        <Q x={mx + 2} y={100} w={41} h={1} c="#000" o={0.15} />
      </g>
    ))}
    {/* monitor com planilha na mesa da esquerda */}
    <Q x={16} y={60} w={26} h={20} c="#1B1A19" />
    <Q x={17} y={61} w={24} h={16} c="#FFFFFF" />
    {Array.from({ length: 6 }, (_, k) => (
      <g key={k}>
        <Q x={18} y={63 + k * 2} w={9} h={1} c="#6B6A66" />
        <Q x={29} y={63 + k * 2} w={4} h={1} c="#9A9AA6" />
        <Q x={35} y={63 + k * 2} w={5} h={1} c={k < 1 + (Math.floor(f / 10) % 6) ? "#2FAE5E" : "#D9F2E1"} />
      </g>
    ))}
    <Q x={27} y={80} w={4} h={2} c="#1B1A19" />
    {/* pilha de envelopes na mesa da direita */}
    {[
      [111, 74],
      [117, 72],
      [113, 69],
      [119, 77],
    ].map(([ex, ey], k) => (
      <g key={k}>
        <Q x={ex} y={ey} w={11} h={7} c="#1B1A19" />
        <Q x={ex + 1} y={ey + 1} w={9} h={5} c="#FFFFFF" />
        <Q x={ex + 5} y={ey + 3} w={1} h={1} c="#D23B3B" />
      </g>
    ))}
  </Px>
);

/* ---------------------------- parede de tijolos azul ---------------------------- */

export const Tijolos: React.FC<{ altura?: number }> = ({ altura = 74 }) => (
  <Px w={150} h={altura} cel={6}>
    <Q x={0} y={0} w={150} h={altura} c="#2B3A6E" />
    {Array.from({ length: Math.ceil(altura / 4) }, (_, r) =>
      Array.from({ length: 20 }, (_, k) => <Q key={`${r}-${k}`} x={k * 8 + (r % 2) * 4} y={r * 4} w={7} h={3} c={rnd(r * 21 + k) > 0.6 ? "#33447D" : "#2F3F75"} />)
    )}
    <Q x={0} y={altura - 10} w={150} h={10} c="#4A4F63" />
    <Q x={0} y={altura - 10} w={150} h={1} c="#6B7088" />
  </Px>
);
