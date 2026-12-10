import type { ArtKind } from "@/lib/types";

/**
 * Ilustração vetorial usada como imagem provisória enquanto o administrador
 * não cadastra fotografias reais do produto ou projeto.
 */
const BODY: Record<ArtKind, string> = {
  dry20: "#1F4F8F", dry40: "#B5482C", hc: "#2D6A4F", reefer: "#E8EDF3",
  lanchonete: "#F28C00", mercadinho: "#1F4F8F", kitnet: "#55687E", banheiro: "#D5DEEA",
  almoxarifado: "#3E6040", barbearia: "#172B49", escritorio: "#EEF2F7", comercial: "#F28C00",
};

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt)));
  const r = c(n >> 16), g = c((n >> 8) & 255), b = c(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

export function ContainerArt({ kind, className, label }: { kind: ArtKind; className?: string; label?: string }) {
  const long = kind === "dry40" || kind === "hc" || kind === "mercadinho" || kind === "escritorio" || kind === "comercial";
  const tall = kind === "hc" || kind === "kitnet";
  const W = long ? 330 : 236;
  const H = tall ? 132 : 116;
  const x0 = (400 - W) / 2;
  const yb = 196; // base line
  const y0 = yb - H;
  const body = BODY[kind];
  const light = body === "#E8EDF3" || body === "#D5DEEA" || body === "#EEF2F7";
  const dark = shade(body, -38);
  const rib = shade(body, light ? -16 : 22);
  const id = `g-${kind}`;
  const ribs = Array.from({ length: Math.floor((W - 16) / 9) }, (_, i) => x0 + 8 + i * 9);
  const glass = "#9CC3E6";
  const warm = "#FFD9A0";
  const cx = x0 + W / 2;

  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={label ?? "Ilustração de container"}>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#F4F7FB" />
          <stop offset="1" stopColor="#DCE4EF" />
        </linearGradient>
        <linearGradient id={`${id}-sh`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".22" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".18" />
        </linearGradient>
        <linearGradient id={`${id}-gl`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#D8ECFF" />
          <stop offset="1" stopColor={glass} />
        </linearGradient>
      </defs>
      <rect width="400" height="240" fill={`url(#${id}-bg)`} />
      <g opacity=".5" stroke="#071B3B" strokeOpacity=".06">
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={i * 50} y1="0" x2={i * 50} y2="240" />)}
      </g>
      <ellipse cx={cx} cy={yb + 10} rx={W / 1.75} ry="9" fill="#071B3B" opacity=".16" />

      {/* corpo */}
      <rect x={x0} y={y0} width={W} height={H} rx="3" fill={body} />
      {ribs.map((x) => <rect key={x} x={x} y={y0 + 7} width="4" height={H - 14} fill={rib} opacity=".55" />)}
      <rect x={x0} y={y0} width={W} height={H} rx="3" fill={`url(#${id}-sh)`} />
      <rect x={x0} y={y0} width={W} height="7" fill={dark} />
      <rect x={x0} y={yb - 7} width={W} height="7" fill={dark} />
      <rect x={x0} y={y0} width="8" height={H} fill={dark} />
      <rect x={x0 + W - 8} y={y0} width="8" height={H} fill={dark} />
      {[x0, x0 + W - 10].map((x) => [y0, yb - 8].map((y) => <rect key={`${x}-${y}`} x={x} y={y} width="10" height="8" rx="1.5" fill={shade(dark, -20)} />))}

      {/* detalhes por tipo */}
      {(kind === "dry20" || kind === "dry40" || kind === "hc") && (
        <g stroke={dark} strokeWidth="2.5" strokeLinecap="round">
          {[0, 1, 2, 3].map((i) => <line key={i} x1={x0 + W - 52 + i * 11} y1={y0 + 14} x2={x0 + W - 52 + i * 11} y2={yb - 14} />)}
          <line x1={x0 + W - 58} y1={y0 + 10} x2={x0 + W - 58} y2={yb - 10} strokeWidth="1.5" opacity=".6" />
        </g>
      )}
      {kind === "reefer" && (
        <g>
          <rect x={x0 + 14} y={y0 + 16} width="58" height={H - 32} rx="3" fill="#C9D3DF" />
          {Array.from({ length: 6 }, (_, i) => <rect key={i} x={x0 + 20} y={y0 + 24 + i * 11} width="46" height="4" rx="2" fill="#8B99AB" />)}
          <circle cx={x0 + 43} cy={yb - 26} r="7" fill="#F28C00" />
        </g>
      )}
      {(kind === "lanchonete") && (
        <g>
          <rect x={x0 + 34} y={y0 + 26} width={W - 92} height="50" rx="2" fill="#2A1B0A" />
          <rect x={x0 + 34} y={y0 + 26} width={W - 92} height="50" rx="2" fill={warm} opacity=".55" />
          {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={x0 + 52 + i * ((W - 128) / 4)} cy={y0 + 36} r="3" fill="#FFF3D6" />)}
          <path d={`M${x0 + 28} ${y0 + 26} h${W - 80} l-8 -16 h${-(W - 96)} Z`} fill="#071B3B" />
          {Array.from({ length: 8 }, (_, i) => <rect key={i} x={x0 + 34 + i * ((W - 92) / 8)} y={y0 + 11} width={(W - 92) / 16} height="15" fill="#fff" opacity=".85" />)}
          <rect x={x0 + 28} y={y0 + 76} width={W - 80} height="6" fill={dark} />
          <rect x={x0 + W - 46} y={y0 + 26} width="24" height={H - 40} rx="2" fill={dark} />
        </g>
      )}
      {kind === "mercadinho" && (
        <g>
          <rect x={x0 + 40} y={y0 + 12} width={W - 80} height="18" rx="3" fill="#071B3B" />
          <text x={cx} y={y0 + 25} textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="3" fill="#F28C00" fontFamily="Montserrat, sans-serif">MERCADO</text>
          <rect x={cx - 34} y={y0 + 38} width="68" height={H - 52} fill={`url(#${id}-gl)`} stroke="#071B3B" strokeWidth="3" />
          <line x1={cx} y1={y0 + 38} x2={cx} y2={yb - 14} stroke="#071B3B" strokeWidth="3" />
          {[-1, 1].map((s) => <rect key={s} x={cx + s * 58 - 26} y={y0 + 40} width="52" height="38" fill={`url(#${id}-gl)`} stroke="#071B3B" strokeWidth="3" />)}
        </g>
      )}
      {kind === "kitnet" && (
        <g>
          <rect x={x0 + 30} y={y0 + 30} width="70" height="46" fill={`url(#${id}-gl)`} stroke="#F4F7FB" strokeWidth="4" />
          <line x1={x0 + 65} y1={y0 + 30} x2={x0 + 65} y2={y0 + 76} stroke="#F4F7FB" strokeWidth="3" />
          <rect x={x0 + W - 80} y={y0 + 22} width="42" height={H - 36} fill="#3B2A1E" stroke="#F4F7FB" strokeWidth="4" />
          <circle cx={x0 + W - 46} cy={y0 + H / 2 + 8} r="2.5" fill="#F28C00" />
          <rect x={x0 + 112} y={y0 + 30} width="60" height="46" fill={`url(#${id}-gl)`} stroke="#F4F7FB" strokeWidth="4" />
        </g>
      )}
      {kind === "banheiro" && (
        <g>
          {[0, 1].map((i) => {
            const dx = x0 + 44 + i * 82;
            return (
              <g key={i}>
                <rect x={dx} y={y0 + 22} width="56" height={H - 36} rx="2" fill="#172B49" />
                <circle cx={dx + 28} cy={y0 + 46} r="9" fill="none" stroke="#F28C00" strokeWidth="3" />
                {i === 0
                  ? <path d={`M${dx + 28} ${y0 + 56} v14 m-8 -6 h16`} stroke="#F28C00" strokeWidth="3" />
                  : <path d={`M${dx + 34} ${y0 + 40} l8 -8 m-6 0 h6 v6`} stroke="#F28C00" strokeWidth="3" fill="none" />}
              </g>
            );
          })}
          <rect x={x0 + W - 46} y={y0 + 22} width="26" height="18" fill={`url(#${id}-gl)`} />
        </g>
      )}
      {kind === "almoxarifado" && (
        <g>
          <rect x={x0 + 24} y={y0 + 16} width={W - 48} height={H - 30} fill="#1C2533" />
          {[0, 1, 2].map((r) => (
            <g key={r}>
              <rect x={x0 + 30} y={y0 + 40 + r * 26} width={W - 60} height="4" fill="#8B99AB" />
              {Array.from({ length: 6 }, (_, i) => (
                <rect key={i} x={x0 + 36 + i * ((W - 72) / 6)} y={y0 + 24 + r * 26} width={(W - 90) / 6} height="16" rx="1.5"
                  fill={i % 3 === 0 ? "#F28C00" : i % 3 === 1 ? "#C9A77A" : "#DCE4EF"} />
              ))}
            </g>
          ))}
          <path d={`M${x0 + 24} ${y0 + 16} l-22 -6 v${H - 18} l22 -6 Z`} fill={dark} />
          <path d={`M${x0 + W - 24} ${y0 + 16} l22 -6 v${H - 18} l-22 -6 Z`} fill={dark} />
        </g>
      )}
      {kind === "barbearia" && (
        <g>
          <rect x={x0 + 26} y={y0 + 22} width={W - 90} height={H - 36} fill={`url(#${id}-gl)`} stroke="#F28C00" strokeWidth="3" />
          <line x1={x0 + 26 + (W - 90) / 2} y1={y0 + 22} x2={x0 + 26 + (W - 90) / 2} y2={yb - 14} stroke="#F28C00" strokeWidth="3" />
          <text x={x0 + 26 + (W - 90) / 2} y={y0 + 16} textAnchor="middle" fontSize="10" fontWeight="700" letterSpacing="3" fill="#fff" fontFamily="Montserrat, sans-serif">BARBER</text>
          <rect x={x0 + W - 48} y={y0 + 24} width="14" height="56" rx="7" fill="#fff" />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M${x0 + W - 48} ${y0 + 34 + i * 12} l14 -8 v5 l-14 8 Z`} fill={i % 2 ? "#1F4F8F" : "#C9302C"} />)}
        </g>
      )}
      {kind === "escritorio" && (
        <g>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={x0 + 26 + i * 76} y={y0 + 26} width="62" height="44" fill={`url(#${id}-gl)`} stroke="#071B3B" strokeWidth="3" />
              {[0, 1, 2, 3].map((j) => <line key={j} x1={x0 + 28 + i * 76} x2={x0 + 86 + i * 76} y1={y0 + 34 + j * 9} y2={y0 + 34 + j * 9} stroke="#fff" strokeOpacity=".7" strokeWidth="2" />)}
            </g>
          ))}
          <rect x={x0 + W - 70} y={y0 + 18} width="40" height={H - 32} fill="#071B3B" />
          <circle cx={x0 + W - 38} cy={y0 + H / 2 + 6} r="2.5" fill="#F28C00" />
        </g>
      )}
      {kind === "comercial" && (
        <g>
          <rect x={x0 + 20} y={y0 + 14} width={W - 40} height={H - 28} fill={`url(#${id}-gl)`} stroke="#071B3B" strokeWidth="3" />
          {[1, 2, 3, 4].map((i) => <line key={i} x1={x0 + 20 + i * ((W - 40) / 5)} x2={x0 + 20 + i * ((W - 40) / 5)} y1={y0 + 14} y2={yb - 14} stroke="#071B3B" strokeWidth="3" />)}
          {[0, 1, 2].map((i) => <rect key={i} x={x0 + 40 + i * 96} y={yb - 44} width="40" height="30" rx="3" fill="#F28C00" opacity=".85" />)}
        </g>
      )}
    </svg>
  );
}
