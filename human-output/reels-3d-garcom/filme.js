// filme.js — Reels 3D "O garçom não vem". Tudo é função pura do tempo: window.render(t).
import * as THREE from 'three';

// ───────── utilidades de tempo ─────────
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const sm = (x) => x * x * (3 - 2 * x);
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const out = (x) => 1 - Math.pow(1 - x, 3);
const outExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a, b, k) => a + (b - a) * k;
const mola = (t, f = 1.6, d = 6.5) => (t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(f * 2 * Math.PI * t));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const janela = (t, a, b, ent = 0.25, sai = 0.25) => sm(prog(t, a, a + ent)) * (1 - sm(prog(t, b - sai, b)));
let semente = 7;
const rnd = () => { semente = (semente * 16807) % 2147483647; return (semente - 1) / 2147483646; };

// ───────── linha do tempo (narração começa em 0,4 s) ─────────
const A = 0.4;
const L = [0, 3.83, 6.68, 11.73, 19.28, 25.1, 31.03, 36.95, 41.4, 50.06, 55.31, 66.3].map((x) => x + A);
const DUR = 68.2;
// narração nova (voz jovem, silêncios cortados): as cenas acompanham as falas novas por um mapa de tempo
const AN = 0.3;
const LN = [0, 4.04, 7.541, 12.334, 20.52, 26.902, 32.867, 39.649, 44.76, 52.997, 58.247, 68.806].map((x) => x + AN);
const DUR_N = LN[11] + 1.9;
window.DUR = DUR_N;
function mapaTempo(t) {
  const A1 = [...LN, DUR_N], A0 = [...L, DUR];
  for (let i = 0; i < A1.length - 1; i++) if (t <= A1[i + 1]) return A0[i] + (t - A1[i]) * (A0[i + 1] - A0[i]) / (A1[i + 1] - A1[i]);
  return DUR;
}

// ───────── renderizador ─────────
const canvas = document.getElementById('c');
const R = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
R.setPixelRatio(1); R.setSize(1080, 1920, false);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
R.outputColorSpace = THREE.SRGBColorSpace;
const S = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(38, 1080 / 1920, 0.05, 200);

// ───────── materiais ─────────
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.65, ...o });
function texCanvas(w, h, desenho) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; desenho(cv.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
}
const add = (m, pai = S, sombra = true) => { if (sombra) { m.castShadow = true; m.receiveShadow = true; } pai.add(m); return m; };
const caixa = (w, h, d, mat, x, y, z, pai) => { const m = add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), pai); m.position.set(x, y, z); return m; };
const cil = (rt, rb, h, mat, x, y, z, pai, seg = 32) => { const m = add(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat), pai); m.position.set(x, y, z); return m; };
const esf = (r, mat, x, y, z, pai) => { const m = add(new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), mat), pai); m.position.set(x, y, z); return m; };
const cap = (r, l, mat, pai) => add(new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 8, 16), mat), pai);

// ───────── luz ─────────
const hemi = new THREE.HemisphereLight(0xffe3c2, 0x2a1d14, 0.75); S.add(hemi);
const sol = new THREE.DirectionalLight(0xffe0b8, 1.7);
sol.position.set(-4, 9, 5); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });
sol.shadow.radius = 5; sol.shadow.bias = -0.0006; S.add(sol); S.add(sol.target);
const preenche = new THREE.PointLight(0xffb565, 6, 9, 1.6); preenche.position.set(0, 2.4, 0.4); S.add(preenche);
const luzCozinha = new THREE.PointLight(0xfff1dc, 5, 8, 1.6); luzCozinha.position.set(1.5, 2.6, -5); S.add(luzCozinha);

// ───────── salão ─────────
const piso = texCanvas(1024, 1024, (g, w) => {
  g.fillStyle = '#6e4a2e'; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#7a5434' : '#684429'; g.fillRect(0, i * 64, w, 62); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, i * 64 + 62, w, 2); }
  for (let i = 0; i < 400; i++) { g.strokeStyle = `rgba(40,20,8,${0.05 + rnd() * 0.12})`; g.beginPath(); const y = rnd() * w; g.moveTo(0, y); g.lineTo(w, y + rnd() * 6); g.stroke(); }
});
piso.wrapS = piso.wrapT = THREE.RepeatWrapping; piso.repeat.set(3, 3);
const chao = add(new THREE.Mesh(new THREE.PlaneGeometry(14, 14), M(0xffffff, { map: piso, roughness: 0.55 })));
chao.rotation.x = -Math.PI / 2;
const parede = M(0x8a4b32, { roughness: 0.9 }), parede2 = M(0x2b2a2c, { roughness: 0.9 });
caixa(14, 4, 0.2, parede, 0, 2, -6.6);
caixa(0.2, 4, 14, parede2, -6.6, 2, 0);
caixa(0.2, 4, 14, parede2, 6.6, 2, 0);
// rodapé de madeira e quadros
caixa(14, 1.1, 0.06, M(0x4a2e1c), 0, 0.55, -6.47);
// janela da noite na parede esquerda
const noite = texCanvas(512, 512, (g, w) => {
  const gr = g.createLinearGradient(0, 0, 0, w); gr.addColorStop(0, '#0b1730'); gr.addColorStop(1, '#25335a'); g.fillStyle = gr; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 80; i++) { g.fillStyle = rnd() < 0.5 ? '#ffd38a' : '#9fc2ff'; g.globalAlpha = 0.4 + rnd() * 0.6; g.fillRect(rnd() * w, 260 + rnd() * 240, 4 + rnd() * 8, 4 + rnd() * 8); }
});
const jan = add(new THREE.Mesh(new THREE.PlaneGeometry(3, 2), new THREE.MeshBasicMaterial({ map: noite })), S, false);
jan.position.set(-6.48, 2.1, -1); jan.rotation.y = Math.PI / 2;
caixa(0.12, 2.2, 3.2, M(0x1c140e), -6.52, 2.1, -1);
// relógio de parede
const relogio = new THREE.Group(); relogio.position.set(-2.2, 2.7, -6.45); S.add(relogio);
cil(0.42, 0.42, 0.06, M(0xf3ead8), 0, 0, 0, relogio, 48).rotation.x = Math.PI / 2;
const aroRel = add(new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.035, 12, 48), M(0x2b1d12)), relogio);
const ponteiroH = new THREE.Group(); ponteiroH.position.z = 0.05; relogio.add(ponteiroH);
caixa(0.035, 0.22, 0.02, M(0x1b1b1b), 0, 0.1, 0, ponteiroH);
const ponteiroM = new THREE.Group(); ponteiroM.position.z = 0.06; relogio.add(ponteiroM);
caixa(0.025, 0.34, 0.02, M(0xb3261e), 0, 0.15, 0, ponteiroM);
// luminárias pendentes
const lamp = [];
[[0, 0], [-3, -2.5], [3, -2.5], [-3, 2.5], [3.2, 2.2]].forEach(([x, z]) => {
  cil(0.01, 0.01, 1.2, M(0x111111), x, 3.4, z);
  const cup = add(new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.3, 32, 1, true), M(0x1a1a1a, { side: THREE.DoubleSide, metalness: 0.3 })));
  cup.position.set(x, 2.75, z);
  const b = esf(0.09, new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffc36b, emissiveIntensity: 3 }), x, 2.62, z); b.castShadow = false;
  lamp.push(b);
});
// plantas
function planta(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); S.add(g);
  cil(0.22, 0.17, 0.45, M(0xc46a3c), 0, 0.22, 0, g);
  for (let i = 0; i < 9; i++) { const f = esf(0.22, M(i % 2 ? 0x2f6b34 : 0x3f8a3e), (rnd() - 0.5) * 0.4, 0.6 + rnd() * 0.5, (rnd() - 0.5) * 0.4, g); f.scale.set(1, 1.4, 0.6); f.rotation.z = rnd(); }
}
planta(-5.8, -5.8, 1.3); planta(5.8, -5.6, 1.2); planta(-5.9, 3.5, 1.1);
// cozinha (balcão do passe no fundo)
caixa(6, 1.05, 0.7, M(0x3b3b40, { metalness: 0.4, roughness: 0.35 }), 2, 0.52, -5.3);
caixa(6, 0.06, 0.8, M(0xcfcfd2, { metalness: 0.7, roughness: 0.25 }), 2, 1.08, -5.3);
caixa(6, 0.5, 0.6, M(0x2b2b30), 2, 2.9, -6.2);
// tablet da cozinha na parede
const telaCoz = texCanvas(512, 320, (g, w, h) => { g.fillStyle = '#0d1017'; g.fillRect(0, 0, w, h); g.fillStyle = '#151a24'; for (let i = 0; i < 3; i++) g.fillRect(16 + i * 166, 50, 150, 250); g.fillStyle = '#e9a93f'; g.fillRect(26, 62, 130, 90); g.fillStyle = '#f6efe5'; g.font = '28px sans-serif'; g.fillText('Cozinha', 18, 36); });
const tablet = new THREE.Group(); tablet.position.set(0.4, 1.75, -6.45); S.add(tablet);
caixa(0.95, 0.62, 0.04, M(0x07090d), 0, 0, 0, tablet);
const telaTab = add(new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.55), new THREE.MeshBasicMaterial({ map: telaCoz })), tablet, false);
telaTab.position.z = 0.025;
const brilhoTab = add(new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.85), new THREE.MeshBasicMaterial({ color: 0xe9a93f, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })), tablet, false);
brilhoTab.position.z = 0.02;

// ───────── mesas ─────────
const madeira = M(0x5a3820, { roughness: 0.5 });
function mesa(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); S.add(g);
  cil(0.62, 0.62, 0.05, madeira, 0, 0.75, 0, g, 48);
  cil(0.05, 0.07, 0.72, M(0x1c1c1c, { metalness: 0.5 }), 0, 0.37, 0, g);
  cil(0.3, 0.3, 0.03, M(0x1c1c1c, { metalness: 0.5 }), 0, 0.015, 0, g);
  return g;
}
function cadeira(x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; S.add(g);
  const mt = M(0x3a2618);
  caixa(0.46, 0.05, 0.44, mt, 0, 0.46, 0, g);
  caixa(0.46, 0.5, 0.05, mt, 0, 0.72, -0.21, g);
  [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]].forEach(([a, b]) => caixa(0.04, 0.46, 0.04, mt, a, 0.23, b, g));
  return g;
}
const mesa7 = mesa(0, 0);
cadeira(-0.78, 0, Math.PI / 2); cadeira(0.78, 0, -Math.PI / 2);
const outras = [[-3, -2.5], [3, -2.5], [-3, 2.5], [3.2, 2.2]];
outras.forEach(([x, z]) => { mesa(x, z); cadeira(x - 0.78, z, Math.PI / 2); cadeira(x + 0.78, z, -Math.PI / 2); });

// plaquinha com QR na mesa 7
const qrTex = texCanvas(256, 256, (g, w) => {
  g.fillStyle = '#171c27'; g.fillRect(0, 0, w, w); g.fillStyle = '#e9a93f';
  const n = 13, c = (w - 40) / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const fixo = (x < 4 && y < 4) || (x > 8 && y < 4) || (x < 4 && y > 8); const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; if (fixo ? ((x % 4 === 0 || x % 4 === 3 || y % 4 === 0 || y % 4 === 3) || (x % 4 > 0 && x % 4 < 3 && y % 4 > 0 && y % 4 < 3)) : v - Math.floor(v) > 0.5) g.fillRect(20 + x * c, 20 + y * c, c - 1, c - 1); }
});
const placa = new THREE.Group(); placa.position.set(0.05, 0.775, -0.25); S.add(placa);
const pl = caixa(0.2, 0.26, 0.015, M(0x171c27), 0, 0.13, 0, placa); pl.rotation.x = -0.25;
const qrM = new THREE.MeshStandardMaterial({ map: qrTex, emissive: 0xe9a93f, emissiveIntensity: 0, emissiveMap: qrTex });
const qrFace = add(new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.17), qrM), placa, false);
qrFace.position.set(0, 0.15, 0.03); qrFace.rotation.x = -0.25; qrFace.rotation.y = 0;
placa.rotation.y = Math.PI / 2 * 0; // de frente para +z

// ───────── personagens ─────────
const pele = [0xe9b48f, 0xc98b62, 0x8d5a3b, 0xf1c6a5];
function pessoa({ c = 0xffffff, calca = 0x222a38, peleC = pele[0], cabelo = 0x2a1a12, tipoCabelo = 'curto', avental = false, touca = false, h = 1 }) {
  const g = new THREE.Group(); S.add(g);
  const P = { g, h };
  const quadril = new THREE.Group(); quadril.position.y = 0.9 * h; g.add(quadril); P.quadril = quadril;
  const mC = M(c), mCal = M(calca), mPele = M(peleC, { roughness: 0.55 });
  // pernas
  P.pernas = [-1, 1].map((s) => {
    const coxa = new THREE.Group(); coxa.position.set(0.1 * s, 0, 0); quadril.add(coxa);
    const cx = cap(0.075, 0.3, mCal, coxa); cx.position.y = -0.2;
    const joelho = new THREE.Group(); joelho.position.y = -0.42; coxa.add(joelho);
    const cn = cap(0.065, 0.3, mCal, joelho); cn.position.y = -0.2;
    const pe = caixa(0.11, 0.07, 0.24, M(0x1a1410), 0, -0.42, 0.05, joelho);
    return { coxa, joelho };
  });
  // tronco
  const tronco = cap(0.19, 0.34, mC, quadril); tronco.position.y = 0.3; tronco.scale.set(1, 1, 0.75);
  if (avental) { const av = caixa(0.34, 0.55, 0.03, M(0x16181d), 0, 0.05, 0.15, quadril); }
  const pesc = cil(0.06, 0.06, 0.1, mPele, 0, 0.6, 0, quadril);
  const cabeca = new THREE.Group(); cabeca.position.y = 0.8; quadril.add(cabeca); P.cabeca = cabeca;
  esf(0.17, mPele, 0, 0, 0, cabeca).scale.set(1, 1.08, 1);
  // olhos
  const mOlho = M(0x15100d, { roughness: 0.2 });
  P.olhos = [-1, 1].map((s) => { const o = esf(0.022, mOlho, 0.06 * s, 0.03, 0.15, cabeca); o.castShadow = false; return o; });
  P.sobr = [-1, 1].map((s) => { const b = caixa(0.06, 0.014, 0.02, M(cabelo), 0.06 * s, 0.085, 0.155, cabeca); b.castShadow = false; return b; });
  // boca: sorriso, bravo e neutro
  const mBoca = M(0x5a2018);
  const arco = new THREE.TorusGeometry(0.035, 0.009, 8, 20, Math.PI);
  P.sorriso = add(new THREE.Mesh(arco, mBoca), cabeca, false); P.sorriso.position.set(0, -0.055, 0.155); P.sorriso.rotation.z = Math.PI;
  P.bravo = add(new THREE.Mesh(arco, mBoca), cabeca, false); P.bravo.position.set(0, -0.075, 0.155);
  P.neutro = caixa(0.05, 0.01, 0.01, mBoca, 0, -0.06, 0.158, cabeca); P.neutro.castShadow = false;
  // cabelo
  const mCab = M(cabelo, { roughness: 0.8 });
  const topo = esf(0.18, mCab, 0, 0.04, -0.015, cabeca); topo.scale.set(1.02, 0.9, 1.05);
  const corte = new THREE.Mesh(new THREE.SphereGeometry(0.181, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.42), mCab); cabeca.add(corte); corte.position.y = 0.02; corte.rotation.x = -0.35;
  topo.visible = false;
  if (tipoCabelo === 'longo') { const tr = cap(0.15, 0.3, mCab, cabeca); tr.position.set(0, -0.18, -0.07); tr.scale.set(1.15, 1, 0.6); }
  if (touca) { cil(0.17, 0.15, 0.18, M(0xf4f4f4), 0, 0.2, 0, cabeca); esf(0.2, M(0xf4f4f4), 0, 0.32, 0, cabeca).scale.set(1, 0.55, 1); }
  // braços
  P.bracos = [-1, 1].map((s) => {
    const ombro = new THREE.Group(); ombro.position.set(0.25 * s, 0.5, 0); quadril.add(ombro);
    const b1 = cap(0.06, 0.22, mC, ombro); b1.position.y = -0.15;
    const cot = new THREE.Group(); cot.position.y = -0.3; ombro.add(cot);
    const b2 = cap(0.05, 0.2, mPele, cot); b2.position.y = -0.13;
    const mao = new THREE.Group(); mao.position.y = -0.29; cot.add(mao);
    esf(0.055, mPele, 0, 0, 0, mao);
    return { ombro, cot, mao };
  });
  P.humor = (v) => { P.sorriso.visible = v > 0.3; P.bravo.visible = v < -0.3; P.neutro.visible = Math.abs(v) <= 0.3; P.sobr.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * clamp(-v) * 0.5; b.position.y = 0.085 - clamp(-v) * 0.01; }); };
  P.piscar = (t, fase = 0) => { const k = ((t + fase) % 3.7) < 0.12 ? 0.15 : 1; P.olhos.forEach((o) => (o.scale.y = k)); };
  P.sentar = () => { quadril.position.y = 0.5 * h; P.pernas.forEach((p) => { p.coxa.rotation.x = -Math.PI / 2; p.joelho.rotation.x = Math.PI / 2; }); };
  P.depe = () => { quadril.position.y = 0.9 * h; P.pernas.forEach((p) => { p.coxa.rotation.x = 0; p.joelho.rotation.x = 0; }); };
  P.andar = (fase, amp = 1) => { P.depe(); const s = Math.sin(fase); P.pernas[0].coxa.rotation.x = 0.5 * s * amp; P.pernas[1].coxa.rotation.x = -0.5 * s * amp; P.pernas[0].joelho.rotation.x = Math.max(0, -s) * 0.7 * amp; P.pernas[1].joelho.rotation.x = Math.max(0, s) * 0.7 * amp; quadril.position.y = 0.9 * h + Math.abs(Math.cos(fase)) * 0.04 * amp; P.bracos[0].ombro.rotation.x = -0.4 * s * amp; P.bracos[1].ombro.rotation.x = 0.4 * s * amp; };
  P.repouso = () => P.bracos.forEach((b) => { b.ombro.rotation.set(0, 0, 0); b.cot.rotation.set(0, 0, 0); });
  P.humor(0);
  return P;
}
const julia = pessoa({ c: 0xc2553a, calca: 0x2a3142, peleC: pele[1], cabelo: 0x2a160c, tipoCabelo: 'longo', h: 0.96 });
const pedro = pessoa({ c: 0x3b6aa0, calca: 0x2b2b2b, peleC: pele[0], cabelo: 0x3b2414 });
const teo = pessoa({ c: 0xf2f2ee, calca: 0x1a1a1a, peleC: pele[2], cabelo: 0x111111, avental: true });
const rita = pessoa({ c: 0xf7f7f7, calca: 0x2a2a2a, peleC: pele[3], cabelo: 0x5a3a22, touca: true, h: 0.95 });
// figurantes nas outras mesas
const cores = [0x6b8f5e, 0x9a6fb0, 0xd9a441, 0x4d7f8c, 0xb5523b, 0x5c5c8a, 0x8a6a4a, 0x3f6f5a];
const figurantes = [];
outras.forEach(([x, z], i) => [-1, 1].forEach((s, j) => {
  const f = pessoa({ c: cores[(i * 2 + j) % cores.length], peleC: pele[(i + j) % 4], cabelo: [0x1a120c, 0x5a3a22, 0x2a1a12, 0x8a6a3a][(i + j) % 4], tipoCabelo: (i + j) % 2 ? 'longo' : 'curto', h: 0.97 });
  f.sentar(); f.g.position.set(x + 0.72 * s, 0, z); f.g.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2;
  f.bracos.forEach((b) => { b.ombro.rotation.x = -0.9; b.cot.rotation.x = -0.6; });
  f.humor(0.5); figurantes.push(f);
}));
// objetos de mão
const bloco = caixa(0.1, 0.14, 0.015, M(0xf3ecdc), 0, -0.04, 0.05, teo.bracos[0].mao); bloco.visible = false;
const bandeja = cil(0.2, 0.2, 0.02, M(0x9aa0a8, { metalness: 0.7, roughness: 0.3 }), 0, 0.02, 0, teo.bracos[1].mao, 40);
const maquina = caixa(0.08, 0.14, 0.03, M(0x1d1f25), 0, -0.04, 0.05, teo.bracos[1].mao); maquina.visible = false;
caixa(0.06, 0.04, 0.032, M(0x5bd38c, { emissive: 0x2f8a55 }), 0, 0.01, 0.0, maquina);
const celJ = caixa(0.075, 0.15, 0.012, M(0x07090d), 0, -0.04, 0.04, julia.bracos[1].mao); celJ.visible = false;
const celTela = add(new THREE.Mesh(new THREE.PlaneGeometry(0.065, 0.135), new THREE.MeshBasicMaterial({ color: 0xe9a93f })), celJ, false); celTela.position.z = 0.007;
const papelComanda = caixa(0.1, 0.14, 0.004, M(0xf3ecdc), 0, -0.02, 0.05, rita.bracos[1].mao); papelComanda.visible = false;

// ───────── pratos 3D ─────────
function prato() { const p = new THREE.Mesh(new THREE.LatheGeometry([V(0, 0.005, 0), V(0.14, 0.005, 0), V(0.17, 0.02, 0), V(0.2, 0.03, 0), V(0.19, 0.035, 0), V(0, 0.02, 0)].map((v) => new THREE.Vector2(v.x, v.y)), 48), M(0xf5f1e9, { roughness: 0.2 })); p.castShadow = p.receiveShadow = true; return p; }
function burger() {
  const g = new THREE.Group(); g.add(prato());
  const pao = M(0xc47a36, { roughness: 0.45 });
  const base = cil(0.09, 0.085, 0.035, pao, 0, 0.045, 0, g);
  cil(0.095, 0.095, 0.03, M(0x4a2817), 0, 0.075, 0, g);
  const q = caixa(0.17, 0.008, 0.17, M(0xf2b237), 0, 0.093, 0, g); q.rotation.y = 0.4;
  const ceb = new THREE.Group(); g.add(ceb);
  for (let i = 0; i < 3; i++) { const r = add(new THREE.Mesh(new THREE.TorusGeometry(0.045 + i * 0.008, 0.009, 8, 28), M(i % 2 ? 0xa04aa8 : 0xd7a3dc, { roughness: 0.3 })), ceb); r.rotation.x = Math.PI / 2 + 0.25; r.position.set(0.07 + 0.025 * i, 0.1 + 0.004 * i, 0.05 - 0.035 * i); }
  const topo = new THREE.Mesh(new THREE.SphereGeometry(0.1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), pao); topo.scale.y = 0.6; topo.position.y = 0.1; topo.castShadow = true; g.add(topo);
  for (let i = 0; i < 14; i++) { const s = esf(0.006, M(0xfbf0d2), 0, 0, 0, g); const a = rnd() * 6.3, r = rnd() * 0.07; s.position.set(Math.cos(a) * r, 0.1 + Math.sqrt(0.01 - r * r) * 0.6, Math.sin(a) * r); s.scale.set(1, 0.5, 1.6); }
  g.userData.cebola = ceb; return g;
}
function massa() {
  const g = new THREE.Group(); g.add(prato());
  const geo = [];
  const m = M(0xf0c66e, { roughness: 0.4 });
  for (let k = 0; k < 40; k++) { const pts = []; const r0 = 0.02 + rnd() * 0.09, a0 = rnd() * 6.3; for (let i = 0; i <= 20; i++) { const u = i / 20, a = a0 + u * 5; const r = r0 + Math.sin(u * 7 + k) * 0.015; pts.push(V(Math.cos(a) * r, 0.035 + (0.12 - r) * 0.35, Math.sin(a) * r)); } const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.004, 5), m); tb.castShadow = true; g.add(tb); }
  const molho = esf(0.045, M(0xa8281a, { roughness: 0.25 }), 0, 0.085, 0, g); molho.scale.set(1, 0.4, 1);
  esf(0.012, M(0x2f7a2c), 0.015, 0.1, 0.01, g).scale.set(1.6, 0.3, 1);
  return g;
}
function suco() {
  const g = new THREE.Group();
  cil(0.045, 0.04, 0.13, M(0xffffff, { transparent: true, opacity: 0.28, roughness: 0.05 }), 0, 0.065, 0, g);
  cil(0.041, 0.037, 0.11, M(0xf28c14, { roughness: 0.2, emissive: 0x5a2200, emissiveIntensity: 0.25 }), 0, 0.058, 0, g);
  const c = cil(0.005, 0.005, 0.18, M(0xf6efe2), 0.02, 0.12, 0, g); c.rotation.z = -0.3;
  return g;
}
const servidos = new THREE.Group(); S.add(servidos); servidos.position.set(0, 0.775, 0);
const bJ = burger(); bJ.position.set(-0.3, 0, 0.12); servidos.add(bJ);
const mP = massa(); mP.position.set(0.3, 0, 0.1); servidos.add(mP);
const s1 = suco(); s1.position.set(-0.2, 0, -0.22); servidos.add(s1);
const s2 = suco(); s2.position.set(0.22, 0, -0.2); servidos.add(s2);
// anel holográfico do 3D
const holo = new THREE.MeshBasicMaterial({ color: 0xffcf7a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
const aneis = [bJ, mP, s1, s2].map((p) => { const r = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.2, 48), holo.clone()); r.rotation.x = -Math.PI / 2; r.position.copy(p.position); r.position.y = 0.005; servidos.add(r); return r; });

// ───────── faísca ─────────
const estrelaTex = texCanvas(256, 256, (g, w) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,220,140,0.9)'); gr.addColorStop(0.25, 'rgba(233,169,63,0.45)'); gr.addColorStop(1, 'rgba(233,169,63,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w);
  g.fillStyle = '#ffe2a0'; g.beginPath(); g.moveTo(128, 50); g.quadraticCurveTo(135, 121, 206, 128); g.quadraticCurveTo(135, 135, 128, 206); g.quadraticCurveTo(121, 135, 50, 128); g.quadraticCurveTo(121, 121, 128, 50); g.fill();
});
const faisca = new THREE.Sprite(new THREE.SpriteMaterial({ map: estrelaTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
faisca.scale.setScalar(0.35); S.add(faisca);
const luzF = new THREE.PointLight(0xffc35c, 0, 3, 1.5); S.add(luzF);
const rastro = Array.from({ length: 10 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: estrelaTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); S.add(s); return s; });

// ───────── exterior (fachada) ─────────
const EX = new THREE.Group(); EX.position.set(40, 0, 0); S.add(EX);
const calc = add(new THREE.Mesh(new THREE.PlaneGeometry(30, 12), M(0x4a4d55, { roughness: 0.9 })), EX); calc.rotation.x = -Math.PI / 2; calc.position.z = 3;
const rua = add(new THREE.Mesh(new THREE.PlaneGeometry(30, 8), M(0x1f2026, { roughness: 0.95 })), EX); rua.rotation.x = -Math.PI / 2; rua.position.set(0, 0.002, 10);
const fachada = M(0x5a3022, { roughness: 0.85 });
caixa(4, 4.4, 0.4, fachada, -3.6, 2.2, -1, EX); caixa(4, 4.4, 0.4, fachada, 3.6, 2.2, -1, EX); caixa(3.2, 1.6, 0.4, fachada, 0, 3.6, -1, EX);
const dentro = add(new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.8), new THREE.MeshBasicMaterial({ color: 0xffb35c })), EX, false); dentro.position.set(0, 1.4, -1.15);
const porta = new THREE.Group(); porta.position.set(-0.6, 0, -0.85); EX.add(porta);
caixa(1.2, 2.6, 0.06, M(0x2b1a10), 0.6, 1.3, 0, porta);
const vidroP = add(new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.4), new THREE.MeshBasicMaterial({ color: 0xffc77a, transparent: true, opacity: 0.85 })), porta, false); vidroP.position.set(0.6, 1.6, 0.035);
[-3.6, 3.6].forEach((x) => { const j = add(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), new THREE.MeshBasicMaterial({ color: 0xffb860 })), EX, false); j.position.set(x, 1.9, -0.78); });
const placaTex = texCanvas(1024, 256, (g, w, h) => { g.fillStyle = '#120d0a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffcf7a'; g.font = 'italic 130px IS, Georgia, serif'; g.textAlign = 'center'; g.fillText('Bistrô da Esquina', w / 2, 170); });
const placaF = add(new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.9), new THREE.MeshBasicMaterial({ map: placaTex })), EX, false); placaF.position.set(0, 3.55, -0.78);
const poste = cil(0.06, 0.08, 4.2, M(0x1a1a1a, { metalness: 0.5 }), 5.6, 2.1, 2, EX);
esf(0.25, new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffc36b, emissiveIntensity: 3 }), 5.6, 4.3, 2, EX).castShadow = false;
const luzRua = new THREE.PointLight(0xffc77a, 14, 14, 1.4); luzRua.position.set(5.4, 4, 2); EX.add(luzRua);
const luzPorta = new THREE.PointLight(0xffb35c, 10, 8, 1.5); luzPorta.position.set(0, 2, 0.6); EX.add(luzPorta);
const lixeira = cil(0.25, 0.22, 0.8, M(0x2f3b33), -2.6, 0.4, 1.0, EX);
const guardanapo = caixa(0.18, 0.02, 0.18, M(0xf3efe6), 0, 0, 0, S); guardanapo.visible = false;

// ───────── DOM ─────────
const $ = (s) => document.querySelector(s);
const dom = { cap: $('#cap'), tag: $('#tag'), vhs: $('#vhs'), papel: $('#papel'), fm: $('#foneMenu'), fs: $('#foneStatus'), painel: $('#painel'), bens: $('#bens'), falaJ: $('#falaJ'), falaV: $('#falaV'), cta: $('#cta'), flash: $('#flash'), topo: $('#topo') };
const ICONE = 'M50 0 C53 34 66 47 100 50 C66 53 53 66 50 100 C47 66 34 53 0 50 C34 47 47 34 50 0 Z';
const BENS = ['Menos espera', 'Pedido sem erro', 'Comanda no painel', 'Conta em 1 toque', 'Pedido em 3D na mesa'];
dom.bens.innerHTML = BENS.map((b) => `<div><svg viewBox="0 0 100 100"><path d="${ICONE}"/></svg><b>${b}</b></div>`).join('');
const set = (el, o, extra = '') => { el.style.opacity = o.toFixed(3); el.style.visibility = o > 0.001 ? 'visible' : 'hidden'; if (extra !== null) el.style.transform = extra; };

// legendas: [início, fim, html, etiqueta]
const LEG = [
  [L[0] + 0.15, L[1] - 0.15, 'Esse cliente <em>nunca mais</em> volta', 'o problema'],
  [L[1] + 0.6, L[2], 'Esperando o <em>garçom</em>…', 'o problema'],
  [L[2] + 0.2, L[2] + 2.4, 'Anotou <em>errado</em>', 'o problema'],
  [L[2] + 3.0, L[3], 'Pedi <em>SEM</em> cebola!', 'o problema'],
  [L[3] + 1.2, L[3] + 4.0, 'Agora com o <em>cardápio digital</em>', 'a solução'],
  [L[3] + 4.0, L[4], 'Fica até o <em>final</em>', 'a solução'],
  [L[4] + 0.2, L[5], 'Pede na hora, <em>sem esperar</em>', 'cardápio no celular'],
  [L[5] + 0.2, L[6], 'O pedido em <em>3D</em>, na mesa', 'mesa 3D'],
  [L[6] + 0.2, L[7], 'A comanda cai no <em>painel</em>', 'painel da cozinha'],
  [L[7] + 0.2, L[8], 'Acompanha <em>pelo celular</em>', 'em tempo real'],
  [L[8] + 0.2, L[9], 'Conta em <em>1 toque</em>', 'pedir a conta'],
  [L[9] + 0.1, L[10], 'O que você <em>ganha</em>', 'os benefícios'],
  [L[10] + 0.15, L[10] + 3.3, 'Esse cliente <em>volta</em>', 'o final'],
];
let legAtual = -1;
function legenda(t) {
  let i = LEG.findIndex(([a, b]) => t >= a && t < b);
  if (i !== legAtual) { dom.cap.innerHTML = i >= 0 ? LEG[i][2].split(' ').map((w) => `<span class="w">${w}</span>`).join(' ').replace(/<span class="w"><em>/g, '<span class="w"><em>') : ''; legAtual = i; }
  if (i < 0) { set(dom.cap, 0); return; }
  const [a, b, , tag] = LEG[i];
  dom.tag.textContent = tag;
  set(dom.cap, 1, 'none');
  [...dom.cap.querySelectorAll('.w')].forEach((w, k) => { const p = out(prog(t, a + k * 0.06, a + k * 0.06 + 0.35)); const s = sm(prog(t, b - 0.2, b)); w.style.opacity = (p * (1 - s)).toFixed(3); w.style.filter = `blur(${((1 - p) * 10 + s * 8).toFixed(1)}px)`; w.style.transform = `translateY(${((1 - p) * 26).toFixed(1)}px)`; });
}

// ───────── câmera ─────────
const alvo = V(0, 0, 0);
function camPose(p, a, fov = 38) { cam.position.copy(p); alvo.copy(a); cam.lookAt(alvo); cam.fov = fov; cam.updateProjectionMatrix(); }
const vl = (a, b, k) => V(lerp(a.x, b.x, k), lerp(a.y, b.y, k), lerp(a.z, b.z, k));

// caminhos do garçom pelo salão
const rotaCorrida = [V(-5.5, 0, 1.3), V(5.5, 0, 1.2)];
function posCaminho(pts, k) { const n = pts.length - 1; const i = Math.min(n - 1, Math.floor(k * n)); const u = k * n - i; return vl(pts[i], pts[i + 1], u); }

// ───────── estado por quadro ─────────
function render(t) {
  semente = 7;
  const rebob = L[3] + 0.2; // segundo rebobinar
  // padrão do salão
  S.background = new THREE.Color(0x1a120d);
  hemi.intensity = 0.75; sol.intensity = 1.7;
  [julia, pedro].forEach((p) => { p.g.visible = true; p.repouso(); p.sentar(); p.humor(0); p.cabeca.rotation.set(0, 0, 0); });
  julia.g.position.set(-0.72, 0, 0); julia.g.rotation.y = Math.PI / 2;
  pedro.g.position.set(0.72, 0, 0); pedro.g.rotation.y = -Math.PI / 2;
  julia.piscar(t, 0.3); pedro.piscar(t, 1.7); teo.piscar(t, 2.2); rita.piscar(t, 0.9);
  julia.bracos.forEach((b) => { b.ombro.rotation.x = -0.75; b.cot.rotation.x = -0.9; });
  pedro.bracos.forEach((b) => { b.ombro.rotation.x = -0.75; b.cot.rotation.x = -0.9; });
  teo.g.visible = true; teo.repouso(); teo.depe(); teo.humor(0.4); bloco.visible = false; bandeja.visible = false; maquina.visible = false;
  rita.g.visible = true; rita.repouso(); rita.depe(); rita.g.position.set(1.6, 0, -5.9); rita.g.rotation.y = 0; rita.humor(0.3); papelComanda.visible = false;
  celJ.visible = false; guardanapo.visible = false;
  servidos.visible = false; bJ.visible = mP.visible = s1.visible = s2.visible = true; bJ.userData.cebola.visible = false;
  [bJ, mP, s1, s2].forEach((p) => { p.scale.setScalar(1); });
  aneis.forEach((r) => (r.material.opacity = 0));
  qrM.emissiveIntensity = 0; faisca.visible = false; luzF.intensity = 0; rastro.forEach((r) => (r.material.opacity = 0));
  brilhoTab.material.opacity = 0;
  figurantes.forEach((f, i) => { f.cabeca.rotation.y = 0.2 * Math.sin(t * 0.7 + i); f.bracos[0].cot.rotation.x = -0.6 - 0.25 * Math.max(0, Math.sin(t * 1.3 + i * 1.7)); f.piscar(t, i * 0.37); });
  // relógio
  const veloc = t < L[3] ? 1 : 0.05;
  ponteiroM.rotation.z = -t * (t > L[1] && t < L[2] ? 6 : 0.3);
  ponteiroH.rotation.z = -t * (t > L[1] && t < L[2] ? 0.5 : 0.02);
  // DOM padrão
  ['vhs', 'papel', 'fm', 'fs', 'painel', 'bens', 'falaJ', 'falaV', 'cta', 'flash'].forEach((k) => set(dom[k], 0, null));
  canvas.style.filter = 'none'; canvas.style.transform = 'none';
  set(dom.topo, 1, null);

  // ── CENA 1 · gancho: o casal sai bravo ──
  if (t < L[1]) {
    S.background = new THREE.Color(0x0b1020); hemi.intensity = 0.35; sol.intensity = 0.3;
    const k = prog(t, 0.2, 2.6);
    porta.rotation.y = -1.4 * out(prog(t, 0.1, 0.6)) * (1 - sm(prog(t, 2.4, 2.9)));
    [julia, pedro].forEach((p, i) => { p.depe(); p.g.rotation.y = 0; const x = 40 + (i ? 0.55 : -0.55), z = lerp(-1.2, 2.0, out(k)); p.g.position.set(x, 0, z); p.andar(t * 9 + i * 2, 1 - sm(prog(t, 2.3, 2.7))); p.humor(-1); });
    // Pedro joga o guardanapo na lixeira
    const tj = prog(t, 1.6, 2.3);
    pedro.bracos[0].ombro.rotation.z = 1.2 * Math.sin(Math.PI * tj); pedro.bracos[0].ombro.rotation.x = -0.6 * Math.sin(Math.PI * tj);
    guardanapo.visible = t > 1.9 && t < 2.6; guardanapo.position.copy(vl(V(40.3, 1.0, 2.0), V(37.4, 0.85, 1.0), out(prog(t, 1.9, 2.5)))); guardanapo.rotation.set(t * 6, t * 4, 0);
    julia.cabeca.rotation.set(0.05, 0, 0);
    const cz = lerp(10.5, 7.5, io(prog(t, 0, 2.4)));
    if (t < 2.5) camPose(V(40, 1.8, cz), V(40, 2.2, 0), 44);
    else { const z2 = io(prog(t, 2.5, 3.2)); const jx = julia.g.position.x, jz = julia.g.position.z; camPose(vl(V(40, 1.8, 7.5), V(jx - 0.15, 1.6, jz + 1.35), z2), vl(V(40, 2.2, 0), V(jx, 1.55, jz), z2), lerp(44, 32, z2)); }
    set(dom.falaJ, sm(prog(t, 2.8, 3.0)) * (1 - sm(prog(t, L[1] - 0.25, L[1]))), `translate(${t > 2.9 ? 600 : 560}px, ${t > 2.9 ? 1060 : 560}px) scale(${0.8 + 0.2 * out(prog(t, 2.8, 3.1))})`);
  }
  // ── rebobinar 1 ──
  const r1 = janela(t, L[1] - 0.15, L[1] + 0.75, 0.12, 0.2);
  if (r1 > 0) { set(dom.vhs, r1, null); $('#vhsTxt').textContent = '◀◀ 20 MINUTOS ANTES'; canvas.style.filter = `contrast(1.2) saturate(.6) hue-rotate(-10deg) blur(${(r1 * 1.5).toFixed(1)}px)`; canvas.style.transform = `translateX(${(Math.sin(t * 90) * 10 * r1).toFixed(1)}px)`; }

  // ── CENA 2 · a espera ──
  if (t >= L[1] && t < L[2]) {
    const k = t - L[1];
    julia.humor(k > 1.2 ? -0.5 : 0);
    const br = julia.bracos[1];
    br.ombro.rotation.set(0, 0, -2.7 * out(prog(k, 0.2, 0.6))); br.cot.rotation.z = -0.3 * Math.sin(k * 9) * sm(prog(k, 0.6, 0.9));
    pedro.humor(k > 1.5 ? -0.6 : 0); pedro.cabeca.rotation.y = 0.5 * Math.sin(k * 1.3);
    // Téo passa correndo
    teo.humor(0); bandeja.visible = true;
    const passada = (k * 0.55) % 1, ida = Math.floor(k * 0.55) % 2 === 0;
    const pp = posCaminho(ida ? rotaCorrida : [...rotaCorrida].reverse(), passada);
    teo.g.position.copy(pp); teo.g.rotation.y = ida ? Math.PI / 2 : -Math.PI / 2; teo.andar(k * 13, 1.2);
    teo.bracos[1].ombro.rotation.set(-1.4, 0, 0); teo.bracos[1].cot.rotation.x = -0.3;
    const z = io(prog(k, 0, 2.8));
    camPose(vl(V(-2.2, 1.6, 4.4), V(-1.3, 1.35, 3.0), z), V(-0.4, 1.1, 0), 40);
  }

  // ── CENA 3 · o erro ──
  if (t >= L[2] && t < L[3]) {
    const k = t - L[2];
    teo.g.position.set(0, 0, 0.95); teo.g.rotation.y = Math.PI; bloco.visible = true;
    teo.bracos[0].ombro.rotation.x = -1.2; teo.bracos[0].cot.rotation.x = -0.6;
    teo.bracos[1].ombro.rotation.x = -1.0; teo.bracos[1].cot.rotation.x = -0.9 + 0.15 * Math.sin(k * 18);
    teo.cabeca.rotation.x = 0.35; julia.humor(0); julia.cabeca.rotation.y = -0.4;
    if (k < 2.3) camPose(V(1.6, 1.7, 2.4), V(-0.1, 1.1, 0.3), 36);
    // close no papel (DOM)
    set(dom.papel, janela(t, L[2] + 1.0, L[2] + 2.5, 0.2, 0.2), `rotate(-4deg) scale(${0.9 + 0.1 * out(prog(t, L[2] + 1.0, L[2] + 1.4))})`);
    // cozinha: Rita lê errado
    if (k >= 2.3 && k < 3.5) {
      teo.g.visible = false; papelComanda.visible = true;
      rita.bracos[1].ombro.rotation.x = -1.4; rita.bracos[1].cot.rotation.x = -0.5; rita.cabeca.rotation.x = 0.25; rita.humor(-0.4);
      rita.olhos.forEach((o) => (o.scale.y = 0.35));
      camPose(V(1.0, 1.75, -3.4), V(1.6, 1.45, -5.9), 34);
    }
    // o burger chega com cebola
    if (k >= 3.5) {
      servidos.visible = true; mP.visible = false; s2.visible = false; bJ.userData.cebola.visible = true;
      bJ.position.y = 0.15 * (1 - out(prog(k, 3.5, 3.9)));
      julia.humor(-1); pedro.humor(-0.6); julia.cabeca.rotation.x = 0.35;
      const z = io(prog(k, 3.5, 4.6));
      camPose(vl(V(-0.2, 1.35, 1.4), V(-0.45, 1.15, 0.85), z), V(-0.32, 0.85, 0.12), 34);
      pedro.bracos[1].ombro.rotation.set(0, 0, 2.6 * out(prog(k, 4.2, 4.5)));
    }
  }

  // ── rebobinar 2 + virada ──
  const r2 = janela(t, L[3] - 0.1, L[3] + 1.0, 0.12, 0.25);
  if (r2 > 0) { set(dom.vhs, r2, null); $('#vhsTxt').textContent = '◀◀ VOLTA A FITA'; canvas.style.filter = `contrast(1.2) saturate(.6) blur(${(r2 * 1.5).toFixed(1)}px)`; canvas.style.transform = `translateX(${(Math.sin(t * 90) * 10 * r2).toFixed(1)}px)`; }
  if (t >= L[3] && t < L[4]) {
    const k = t - L[3];
    julia.humor(0.4); pedro.humor(0.4);
    teo.g.position.set(-5, 0, -4); teo.g.rotation.y = 0.5;
    const brilho = sm(prog(k, 1.0, 1.8)) * (0.8 + 0.2 * Math.sin(t * 4));
    qrM.emissiveIntensity = 1.6 * brilho;
    faisca.visible = k > 1.4; const fp = out(prog(k, 1.4, 2.4));
    faisca.position.copy(vl(V(0.05, 0.95, -0.22), V(0.05, 1.35, -0.1), fp)); faisca.scale.setScalar(0.18 + 0.05 * Math.sin(t * 5)); faisca.material.rotation = t;
    luzF.intensity = 2 * brilho; luzF.position.copy(faisca.position);
    const z = io(prog(k, 0.8, 7.2));
    camPose(vl(V(2.4, 2.4, 3.2), V(0.9, 1.35, 1.25), z), vl(V(0, 0.8, 0), V(0.04, 0.95, -0.2), z), lerp(40, 34, z));
  }

  // ── CENA 5 · cardápio no celular ──
  if (t >= L[4] && t < L[5]) {
    const k = t - L[4];
    julia.humor(0.6); pedro.humor(0.5); celJ.visible = true;
    const br = julia.bracos[1]; br.ombro.rotation.set(-1.3, 0, -0.25); br.cot.rotation.x = -0.6;
    julia.cabeca.rotation.x = 0.25;
    qrM.emissiveIntensity = 1.2;
    if (k < 1.6) camPose(vl(V(-1.6, 1.4, 1.2), V(-1.4, 1.3, 0.9), k / 1.6), V(-0.1, 0.95, -0.1), 34);
    else camPose(V(-1.25, 1.5, 0.9), V(-0.3, 1.0, -0.05), 32);
    // o celular (DOM)
    const e = out(prog(k, 1.3, 1.9));
    set(dom.fm, sm(prog(k, 1.3, 1.6)), `translate(260px, ${(560 + (1 - e) * 500).toFixed(0)}px) rotate(${((1 - e) * 8).toFixed(1)}deg)`);
    ['#itB', '#itM', '#itS'].forEach((s, i) => { const tt = prog(k, 2.4 + i * 0.6, 2.7 + i * 0.6); $(s + ' i').style.transform = `scale(${1 + 0.35 * Math.sin(Math.PI * tt)})`; $(s).style.boxShadow = k > 2.4 + i * 0.6 ? 'inset 0 0 0 3px rgba(233,169,63,.7)' : ''; });
    const txt = 'SEM cebola'; const n = Math.floor(clamp((k - 4.3) / 0.8) * txt.length); $('#obsTxt').textContent = txt.slice(0, n) + (k > 4.3 && k < 5.4 && Math.floor(t * 3) % 2 ? '|' : '');
    $('#obs').style.opacity = k > 4.2 ? 1 : 0.35;
    $('#ver3d').style.transform = 'none'; $('#enviar').style.transform = 'none';
  }

  // ── CENA 6 · o pedido em 3D na mesa ──
  if (t >= L[5] && t < L[6]) {
    const k = t - L[5];
    servidos.visible = true; julia.humor(0.9); pedro.humor(0.9); celJ.visible = true;
    const br = julia.bracos[1]; br.ombro.rotation.set(-1.3, 0, -0.25); br.cot.rotation.x = -0.6;
    pedro.quadril.rotation.x = 0.25 * sm(prog(k, 2.0, 2.8)); pedro.cabeca.rotation.x = 0.3 * sm(prog(k, 2.0, 2.8));
    pedro.bracos[0].ombro.rotation.set(-1.4 * sm(prog(k, 3.0, 3.5)), 0, 0);
    [bJ, mP, s1, s2].forEach((p, i) => { const t0 = 0.8 + i * 0.45; const m = mola(k - t0, 1.5, 6); p.scale.setScalar(Math.max(0.001, m)); aneis[i].material.opacity = 0.9 * Math.sin(Math.PI * prog(k, t0 - 0.1, t0 + 0.8)); aneis[i].scale.setScalar(0.6 + 0.8 * prog(k, t0 - 0.1, t0 + 0.8)); });
    servidos.rotation.y = 0.25 * Math.sin(k * 0.6) * sm(prog(k, 2.8, 3.6));
    faisca.visible = k < 2.6; faisca.position.copy(vl(V(0.05, 1.35, -0.1), V(0.3, 1.0, 0.1), sm(prog(k, 0, 2.4)))); faisca.scale.setScalar(0.16);
    luzF.intensity = faisca.visible ? 1.5 : 0; luzF.position.copy(faisca.position);
    const a = lerp(-0.6, 0.9, io(prog(k, 0, 5.6)));
    camPose(V(Math.sin(a) * 1.55, 1.45 - 0.15 * io(prog(k, 0, 5.6)), Math.cos(a) * 1.55), V(0, 0.85, 0), 34);
    // o celular pequeno, com "Ver na minha mesa" apertado
    set(dom.fm, janela(t, L[5], L[5] + 1.2, 0.01, 0.3), 'translate(260px, 560px)');
    $('#ver3d').style.transform = `scale(${1 - 0.06 * Math.sin(Math.PI * prog(k, 0.2, 0.5))})`;
  }

  // ── CENA 7 · a comanda vai para o painel ──
  if (t >= L[6] && t < L[7]) {
    const k = t - L[6];
    servidos.visible = true; julia.humor(0.8); celJ.visible = true;
    const br = julia.bracos[1]; br.ombro.rotation.set(-1.3, 0, -0.25); br.cot.rotation.x = -0.6;
    // o voo da faísca pelo salão até a cozinha
    const fk = io(prog(k, 0.3, 2.0));
    const p0 = V(-0.45, 1.25, 0), p1 = V(0.2, 2.8, -3), p2 = V(0.4, 1.75, -6.35);
    const pf = V((1 - fk) ** 2 * p0.x + 2 * (1 - fk) * fk * p1.x + fk * fk * p2.x, (1 - fk) ** 2 * p0.y + 2 * (1 - fk) * fk * p1.y + fk * fk * p2.y, (1 - fk) ** 2 * p0.z + 2 * (1 - fk) * fk * p1.z + fk * fk * p2.z);
    faisca.visible = k < 2.4; faisca.position.copy(pf); faisca.scale.setScalar(0.3 + 0.05 * Math.sin(t * 6)); luzF.intensity = faisca.visible ? 3 : 0; luzF.position.copy(pf);
    rastro.forEach((r, i) => { const fk2 = io(prog(k - (i + 1) * 0.04, 0.3, 2.0)); r.position.set((1 - fk2) ** 2 * p0.x + 2 * (1 - fk2) * fk2 * p1.x + fk2 * fk2 * p2.x, (1 - fk2) ** 2 * p0.y + 2 * (1 - fk2) * fk2 * p1.y + fk2 * fk2 * p2.y, (1 - fk2) ** 2 * p0.z + 2 * (1 - fk2) * fk2 * p1.z + fk2 * fk2 * p2.z); r.scale.setScalar(0.25 * (1 - i / 10)); r.material.opacity = faisca.visible && k > 0.3 ? 0.5 * (1 - i / 10) : 0; });
    brilhoTab.material.opacity = 0.6 * Math.sin(Math.PI * prog(k, 1.9, 2.8));
    rita.g.rotation.y = Math.PI * sm(prog(k, 2.0, 2.5)); rita.cabeca.rotation.x = -0.1;
    rita.humor(k > 2.6 ? 1 : 0.3);
    rita.bracos[0].ombro.rotation.set(0, 0, 2.2 * sm(prog(k, 4.2, 4.6))); rita.bracos[0].cot.rotation.z = 0.6 * sm(prog(k, 4.2, 4.6));
    const cz = io(prog(k, 0, 2.2));
    if (k < 2.2) camPose(vl(V(-1.6, 1.8, 2.6), V(-0.2, 2.6, 0.5), cz), vl(V(-0.3, 1.2, 0), V(0.4, 1.8, -6), cz), 40);
    else camPose(vl(V(-0.6, 1.9, -3.2), V(-0.2, 1.85, -3.7), prog(k, 2.2, 5.8)), V(0.8, 1.6, -6.2), 38);
    // o painel (DOM)
    const pe = out(prog(k, 2.4, 2.9));
    set(dom.painel, sm(prog(k, 2.4, 2.7)), `translateY(${((1 - pe) * 300).toFixed(0)}px) scale(${0.9 + 0.1 * pe})`);
    $('#nova').style.transform = `translateY(${((1 - mola(k - 2.7, 1.6, 7)) * -120).toFixed(0)}px)`;
    $('#nova').style.opacity = sm(prog(k, 2.7, 2.85));
    $('#selo').style.transform = `rotate(${(10 * Math.sin(k * 20) * (1 - prog(k, 2.8, 4))).toFixed(1)}deg)`;
    $('#relogio').textContent = `00:${String(Math.max(0, Math.floor(k - 2.7))).padStart(2, '0')}`;
    $('#fechar').style.display = 'none';
    $('#nova .o').style.boxShadow = k > 3.6 ? `0 0 0 ${(3 * Math.sin(Math.PI * prog(k, 3.6, 4.4))).toFixed(1)}px #ffcf7a` : 'none';
  }

  // ── CENA 8 · acompanha pelo celular ──
  if (t >= L[7] && t < L[8]) {
    const k = t - L[7];
    const e = out(prog(k, 0, 0.5));
    set(dom.fs, k < 2.5 ? sm(prog(k, 0, 0.3)) * (1 - sm(prog(k, 2.2, 2.5))) : 0, `translate(260px, ${(560 + (1 - e) * 400).toFixed(0)}px)`);
    const en = 0.1 + 0.45 * out(prog(k, 0.5, 0.9)) + 0.45 * out(prog(k, 1.2, 1.6));
    $('#enche').style.height = `${(en * 330).toFixed(0)}px`;
    $('#e1').style.opacity = k > 0.8 ? 1 : 0.35; $('#e2').style.opacity = k > 1.5 ? 1 : 0.35;
    $('#conta').style.opacity = 0.25; $('#conta').style.transform = 'none';
    // Téo chega com o burger certo
    servidos.visible = true; s1.visible = s2.visible = true; bJ.userData.cebola.visible = false; mP.visible = true;
    julia.humor(1); pedro.humor(1);
    const tc = prog(k, 2.2, 3.4);
    teo.g.position.copy(vl(V(-2.6, 0, 2.2), V(-0.35, 0, 0.95), out(tc))); teo.g.rotation.y = Math.PI * 0.8; teo.andar(k * 10, 1 - sm(prog(k, 3.1, 3.4)));
    teo.humor(1);
    julia.bracos[0].ombro.rotation.set(-0.6, 0, 1.6 * sm(prog(k, 3.4, 3.8))); julia.bracos[0].cot.rotation.z = 1.4 * sm(prog(k, 3.4, 3.8));
    camPose(vl(V(1.9, 1.5, 2.2), V(1.4, 1.4, 1.7), prog(k, 2.2, 4.3)), V(-0.4, 0.95, 0.3), 36);
  }

  // ── CENA 9 · pedir a conta ──
  if (t >= L[8] && t < L[9]) {
    const k = t - L[8];
    servidos.visible = true; julia.humor(1); pedro.humor(1);
    [bJ, mP].forEach((p) => p.scale.setScalar(0.001)); // pratos vazios
    celJ.visible = true;
    // celular com "Pedir a conta"
    const fsO = k < 4.0 ? sm(prog(k, 0, 0.3)) * (1 - sm(prog(k, 3.7, 4.0))) : 0;
    set(dom.fs, fsO, 'translate(260px, 560px)');
    $('#enche').style.height = '330px'; $('#e1').style.opacity = 1; $('#e2').style.opacity = 1;
    $('#conta').style.opacity = 1;
    $('#conta').style.transform = `scale(${1 - 0.07 * Math.sin(Math.PI * prog(k, 2.4, 2.75))})`;
    $('#conta').style.boxShadow = k > 2.5 ? `0 0 ${(40 + 60 * Math.sin(Math.PI * prog(k, 2.5, 3.3))).toFixed(0)}px rgba(233,169,63,.7)` : '';
    // painel com "Fechar conta"
    const pO = k >= 3.7 && k < 6.5 ? sm(prog(k, 3.7, 4.0)) * (1 - sm(prog(k, 6.2, 6.5))) : 0;
    set(dom.painel, pO, 'none');
    $('#nova').style.transform = 'none'; $('#nova').style.opacity = 1; $('#fechar').style.display = 'block';
    $('#selo').textContent = '● pediu a conta';
    $('#fechar').style.transform = `scale(${1 + 0.06 * Math.sin(Math.PI * prog(k, 5.0, 5.4))})`;
    // Téo chega com a maquininha
    maquina.visible = true; teo.bracos[1].ombro.rotation.x = -1.2; teo.bracos[1].cot.rotation.x = -0.5;
    const tc = prog(k, 5.6, 7.0);
    teo.g.position.copy(vl(V(-3.2, 0, 2.4), V(0.1, 0, 0.95), out(tc))); teo.g.rotation.y = Math.PI * 0.85; teo.andar(k * 10, 1 - sm(prog(k, 6.7, 7.0))); teo.humor(1);
    pedro.bracos[0].ombro.rotation.set(-1.2 * sm(prog(k, 7.2, 7.6)), 0, 0);
    if (k < 3.7) camPose(V(1.4, 1.45, 0.9), V(0.4, 1.0, -0.05), 34);
    else camPose(vl(V(2.2, 1.9, 3.2), V(1.6, 1.6, 2.4), prog(k, 5.4, 8.6)), V(-0.2, 1.0, 0.4), 38);
  }

  // ── CENA 10 · os benefícios ──
  if (t >= L[9] && t < L[10]) {
    const k = t - L[9];
    servidos.visible = true; julia.humor(1); pedro.humor(1);
    teo.g.position.set(-2.6, 0, -1.2); teo.g.rotation.y = 0.8; bandeja.visible = true; teo.bracos[1].ombro.rotation.x = -1.4;
    const a = 0.3 + 0.5 * prog(k, 0, 5.2);
    camPose(V(Math.sin(a) * 7, 8.5 - prog(k, 0, 5.2), Math.cos(a) * 7), V(0, 0, -0.5), 42);
    lamp.forEach((l, i) => (l.material.emissiveIntensity = 3 + Math.sin(t * 2 + i)));
    set(dom.bens, sm(prog(k, 0.1, 0.4)) * (1 - sm(prog(k, 4.8, 5.1))), 'none');
    [...dom.bens.children].forEach((d, i) => { const p = out(prog(k, 0.2 + i * 0.85, 0.6 + i * 0.85)); d.style.opacity = p; d.style.transform = `translateX(${((1 - p) * -80).toFixed(0)}px)`; d.style.boxShadow = p > 0 ? `inset 0 0 0 3px rgba(233,169,63,${(0.4 + 0.5 * Math.sin(Math.PI * prog(k, 0.3 + i * 0.85, 1.0 + i * 0.85))).toFixed(2)}),0 20px 50px rgba(0,0,0,.5)` : ''; });
  }

  // ── CENA 11 · o final: o casal sai feliz e o CTA ──
  if (t >= L[10]) {
    const k = t - L[10];
    S.background = new THREE.Color(0x0b1020); hemi.intensity = 0.35; sol.intensity = 0.3;
    porta.rotation.y = -1.4 * out(prog(k, 0.0, 0.5));
    [julia, pedro].forEach((p, i) => { p.depe(); p.g.rotation.y = 0; const z = lerp(-1.2, 2.0, out(prog(k, 0.2, 2.4))); p.g.position.set(40 + (i ? 0.5 : -0.5), 0, z); p.andar(k * 8 + i * 2, 1 - sm(prog(k, 2.1, 2.5))); p.humor(1); });
    julia.bracos[1].ombro.rotation.set(0, 0, -2.5 * sm(prog(k, 2.4, 2.7))); julia.bracos[1].cot.rotation.z = -0.4 * Math.sin(k * 8) * sm(prog(k, 2.6, 2.8));
    julia.cabeca.rotation.y = 0.3;
    camPose(vl(V(40, 1.8, 10.5), V(39.9, 1.75, 6.8), io(prog(k, 0, 3.0))), vl(V(40, 2.2, 0), V(40, 1.6, 1.2), io(prog(k, 0, 3.0))), 42);
    set(dom.falaV, sm(prog(k, 2.5, 2.7)) * (1 - sm(prog(k, 3.3, 3.5))), `translate(170px, 820px) scale(${0.8 + 0.2 * out(prog(k, 2.5, 2.8))})`);
    // CTA
    const c = sm(prog(k, 3.35, 3.75));
    if (c > 0) {
      set(dom.cta, c, null); set(dom.topo, 1 - c, null);
      const ka = k - 3.35;
      $('#cta .a').style.cssText = `opacity:${out(prog(ka, 0.1, 0.5))};filter:blur(${((1 - out(prog(ka, 0.1, 0.5))) * 12).toFixed(1)}px)`;
      $('#cta .b').style.cssText = `opacity:${out(prog(ka, 0.35, 0.8))};transform:scale(${(0.85 + 0.15 * out(prog(ka, 0.35, 0.9))).toFixed(3)});filter:brightness(${(1 + 0.8 * (1 - out(prog(ka, 0.5, 1.3)))).toFixed(2)})`;
      $('#cta .c').style.opacity = out(prog(ka, 1.0, 1.4));
      $('#cta .com').style.cssText = `opacity:${out(prog(ka, 1.4, 1.7))};transform:translateY(${((1 - mola(ka - 1.4, 1.4, 6)) * 60).toFixed(0)}px)`;
      $('#cta .seta').style.cssText = `opacity:${out(prog(ka, 1.8, 2.1))};transform:translateY(${(8 * Math.sin(ka * 5)).toFixed(1)}px)`;
      $('#cta .ass').style.opacity = out(prog(ka, 2.2, 2.6));
    }
  }
  // flashes de transição nos cortes de cena
  const cortes = [L[2], L[4], L[5], L[6], L[7], L[8], L[9], L[10]];
  let fl = 0; cortes.forEach((c) => { fl = Math.max(fl, 0.85 * (1 - sm(prog(Math.abs(t - c), 0, 0.12)))); });
  set(dom.flash, fl, null);
  if (t > DUR - 0.5) set(dom.flash, sm(prog(t, DUR - 0.5, DUR)), null);

  legenda(t);
  sol.target.position.set(cam.position.x > 20 ? 40 : 0, 0, 0); sol.position.set((cam.position.x > 20 ? 40 : 0) - 4, 9, 5);
  R.render(S, cam);
}
window.render = (t) => render(mapaTempo(t));
await document.fonts.ready;
render(0);
window.PRONTO = true;
