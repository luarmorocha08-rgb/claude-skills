import * as THREE from 'three';

const W = 1080, H = 1920;
export const DURATION = 45;

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = x => x * x * (3 - 2 * x);
const easeIO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const lerp = (a, b, k) => a + (b - a) * k;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const $ = id => document.getElementById(id);

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
$('stage').appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 400);

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .75, metalness: 0, ...o });
function box(w, h, d, m, x = 0, y = 0, z = 0, parent = scene, shadow = true) {
  const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  me.position.set(x, y, z); me.castShadow = shadow; me.receiveShadow = true; parent.add(me); return me;
}
function rbox(w, h, d, r, m, x, y, z, parent = scene) { // rounded-ish box via capsule-ish trick: box + bevel-less, fine
  return box(w, h, d, m, x, y, z, parent);
}

// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x9fb4ff, 0x1a1530, 0.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xbfd0ff, 1.2);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -9; sun.shadow.camera.right = 9; sun.shadow.camera.top = 9; sun.shadow.camera.bottom = -9;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 60; sun.shadow.bias = -0.0015; sun.shadow.radius = 4;
scene.add(sun); scene.add(sun.target);

// ---------- text sprite ----------
function textSprite(text, color = '#ffffff', size = 160) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d'); g.font = `900 ${size}px Inter Display, Inter, sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color;
  g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 12; g.fillText(text, 128, 138);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  scene.add(s); return s;
}

// ---------- person ----------
function makePerson({ shirt, pants, skin = 0xc68a5e, hair = 0x2a1a12 }) {
  const root = new THREE.Group();
  const mShirt = mat(shirt), mPants = mat(pants), mSkin = mat(skin, { roughness: .6 }), mHair = mat(hair, { roughness: .9 });
  const add = (geo, m, x, y, z, parent = root) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; parent.add(me); return me; };
  add(new THREE.CapsuleGeometry(0.4, 0.5, 8, 20), mShirt, 0, 0.45, 0);
  const headG = new THREE.Group(); headG.position.set(0, 1.42, 0); root.add(headG);
  add(new THREE.CapsuleGeometry(0.12, 0.12, 4, 10), mSkin, 0, -0.32, 0, headG);
  add(new THREE.SphereGeometry(0.36, 28, 20), mSkin, 0, 0, 0, headG);
  const hairM = add(new THREE.SphereGeometry(0.385, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), mHair, 0, 0.03, -0.02, headG); hairM.rotation.x = -0.35;
  const eyeM = mat(0x111111, { roughness: .3 });
  const eyes = [-0.13, 0.13].map(x => add(new THREE.SphereGeometry(0.05, 12, 10), eyeM, x, 0.04, 0.32, headG));
  const mouth = add(new THREE.TorusGeometry(0.08, 0.018, 6, 16, Math.PI), mat(0x5a2a20), 0, -0.13, 0.33, headG); mouth.rotation.z = Math.PI;
  const arms = [-1, 1].map(s => {
    const p = new THREE.Group(); p.position.set(0.5 * s, 0.82, 0); root.add(p);
    add(new THREE.CapsuleGeometry(0.11, 0.42, 6, 12), mShirt, 0, -0.3, 0, p);
    add(new THREE.SphereGeometry(0.13, 14, 12), mSkin, 0, -0.62, 0, p);
    return p;
  });
  const legs = [-1, 1].map(s => {
    const thigh = new THREE.Group(); thigh.position.set(0.2 * s, -0.05, 0); root.add(thigh);
    add(new THREE.CapsuleGeometry(0.16, 0.36, 6, 12), mPants, 0, -0.25, 0, thigh);
    const knee = new THREE.Group(); knee.position.set(0, -0.5, 0); thigh.add(knee);
    add(new THREE.CapsuleGeometry(0.15, 0.36, 6, 12), mPants, 0, -0.25, 0, knee);
    add(new THREE.BoxGeometry(0.26, 0.14, 0.38), mat(0x222222), 0, -0.52, 0.08, knee);
    return { thigh, knee };
  });
  scene.add(root);
  return { root, head: headG, eyes, mouth, armL: arms[0], armR: arms[1], legs };
}

function makePhone(screenColor = 0x0b141a) {
  const g = new THREE.Group();
  box(0.38, 0.74, 0.05, mat(0x15171c, { roughness: .4, metalness: .3 }), 0, 0, 0, g);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.66), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: screenColor, emissiveIntensity: 1.2 }));
  scr.position.z = 0.027; g.add(scr);
  scene.add(g); return { g, scr };
}

// ======================================================================
// SET E — exterior city (night)
// ======================================================================
const E = V(-80, 0, 0);
{
  box(160, 0.2, 160, mat(0x0d1020), E.x, -0.1, E.z - 20, scene, false);
  function windowTex(cols, rows, litChance) {
    const c = document.createElement('canvas'); c.width = cols * 32; c.height = rows * 48;
    const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      if (rnd() < litChance) { g.fillStyle = rnd() < .7 ? '#ffcf7a' : '#9fd0ff'; g.globalAlpha = .5 + rnd() * .5; g.fillRect(i * 32 + 8, j * 48 + 10, 16, 26); }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  for (let i = -4; i <= 4; i++) for (let j = 0; j < 4; j++) {
    if (i === 0 && j === 0) continue;
    const h = 8 + rnd() * 26, w = 6 + rnd() * 3;
    const tex = windowTex(Math.round(w), Math.round(h / 1.5), .25);
    const m = new THREE.MeshStandardMaterial({ color: 0x1c2140, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .9, roughness: .9 });
    box(w, h, 7, m, E.x + i * 11 + (rnd() - .5) * 2, h / 2, E.z - j * 14 - (j ? 6 : 0), scene, false);
  }
  // hero building
  const hb = mat(0x262c52);
  box(12, 22, 10, hb, E.x, 11, E.z - 0, scene, false);
  for (let y = 2; y < 21; y += 3.5) for (let x = -4; x <= 4; x += 4) {
    const lit = (x === 0 && Math.abs(y - 9) < .1);
    const wm = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: lit ? 0xffc46b : (rnd() < .3 ? 0xffcf7a : 0x0b0e1e), emissiveIntensity: lit ? 2.2 : .8 });
    const wq = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), wm); wq.position.set(E.x + x, y, E.z + 5.02); scene.add(wq);
  }
  const moon = new THREE.Mesh(new THREE.SphereGeometry(4, 32, 20), new THREE.MeshBasicMaterial({ color: 0xf4f1de }));
  moon.position.set(E.x + 7, 44, E.z - 90); scene.add(moon);
  const sg = new THREE.BufferGeometry(); const pts = [];
  for (let i = 0; i < 500; i++) pts.push(E.x + (rnd() - .5) * 260, 20 + rnd() * 120, E.z - 100 - rnd() * 40);
  sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: .6 })));
}

// ======================================================================
// SET L — Lucas's living room
// ======================================================================
const L = V(0, 0, 0);
const lucasSet = {};
{
  const floor = mat(0x6b4f3a), wall = mat(0x2f3a5c), wall2 = mat(0x384672);
  box(11, 0.2, 10, floor, L.x, -0.1, L.z - 1);
  box(11, 6, 0.2, wall, L.x, 3, L.z - 4);
  box(0.2, 6, 10, wall2, L.x - 5.5, 3, L.z - 1);
  // rug
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.03, 40), mat(0xd96c4a)); rug.position.set(L.x, 0.02, L.z - 0.6); rug.receiveShadow = true; scene.add(rug);
  // couch
  const cm = mat(0x3c8f86);
  box(3.6, 0.5, 1.4, cm, L.x, 0.3, L.z - 2.1);
  box(3.6, 1.1, 0.4, cm, L.x, 0.85, L.z - 2.75);
  box(0.4, 0.8, 1.4, cm, L.x - 1.9, 0.6, L.z - 2.1);
  box(0.4, 0.8, 1.4, cm, L.x + 1.9, 0.6, L.z - 2.1);
  // AC unit
  lucasSet.ac = box(2.0, 0.6, 0.4, mat(0xf2f2f2, { roughness: .4 }), L.x, 3.4, L.z - 3.75);
  box(1.8, 0.06, 0.05, mat(0x9aa0a6), L.x, 3.18, L.z - 3.53);
  lucasSet.acLed = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshBasicMaterial({ color: 0xff3b3b }));
  lucasSet.acLed.position.set(L.x + 0.8, 3.55, L.z - 3.54); scene.add(lucasSet.acLed);
  lucasSet.acWarn = textSprite('!', '#ff5a5a', 200); lucasSet.acWarn.position.set(L.x + 1.35, 3.9, L.z - 3.4); lucasSet.acWarn.scale.set(.7, .7, .7);
  // window on left wall
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.0), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x1b2a6b, emissiveIntensity: 1 }));
  win.position.set(L.x - 5.38, 2.6, L.z - 0.8); win.rotation.y = Math.PI / 2; scene.add(win); lucasSet.win = win;
  box(0.1, 0.12, 2.8, mat(0xdddddd), L.x - 5.36, 1.55, L.z - 0.8); box(0.1, 0.12, 2.8, mat(0xdddddd), L.x - 5.36, 3.65, L.z - 0.8);
  // floor lamp
  box(0.08, 2.6, 0.08, mat(0x222222), L.x + 3.0, 1.3, L.z - 3.0);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.6, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xffe0a8, emissive: 0xffb45e, emissiveIntensity: .9, side: THREE.DoubleSide }));
  shade.position.set(L.x + 3.0, 2.8, L.z - 3.0); scene.add(shade);
  const lamp = new THREE.PointLight(0xffb066, 14, 12, 1.6); lamp.position.set(L.x + 3.0, 2.6, L.z - 2.7); scene.add(lamp); lucasSet.lamp = lamp;
  // side table + glass
  box(0.9, 0.6, 0.9, mat(0x8a6a4f), L.x - 2.7, 0.3, L.z - 2.1);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(.12, .1, .3, 16), mat(0x9fd8ff, { transparent: true, opacity: .6 })); glass.position.set(L.x - 2.7, .75, L.z - 2.1); scene.add(glass);
  // plant
  box(0.5, 0.5, 0.5, mat(0xc4673b), L.x + 4.3, 0.25, L.z - 3.2);
  const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 0), mat(0x2f9e55, { flatShading: true })); leaves.position.set(L.x + 4.3, 1.1, L.z - 3.2); leaves.castShadow = true; scene.add(leaves);
  // wall clock
  const wc = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .06, 32), mat(0xffffff)); wc.rotation.x = Math.PI / 2; wc.position.set(L.x - 2.6, 4.2, L.z - 3.86); scene.add(wc);
  lucasSet.hand1 = box(0.04, 0.3, 0.02, mat(0x111111), 0, 0, 0, scene, false);
  lucasSet.hand2 = box(0.03, 0.36, 0.02, mat(0x111111), 0, 0, 0, scene, false);
  lucasSet.clockC = V(L.x - 2.6, 4.2, L.z - 3.8);
}
const lucas = makePerson({ shirt: 0x3a7bd5, pants: 0x2b2f3a, skin: 0xb9805a, hair: 0x1d140e });
lucas.root.position.set(L.x, 0.72, L.z - 2.0);
const lucasPhone = makePhone(0x1b3a33);
// sweat drops
const drops = [];
for (let i = 0; i < 5; i++) {
  const d = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: 0x8fd3ff, emissive: 0x2a6f99, emissiveIntensity: .5 }));
  d.scale.y = 1.5; scene.add(d); drops.push(d);
}
// cold air particles (unused until happy end)

// ======================================================================
// SET M — Marcos's bedroom
// ======================================================================
const M = V(30, 0, 0);
const mSet = {};
{
  box(11, 0.2, 10, mat(0x7a5c44), M.x, -0.1, M.z - 1);
  box(11, 6, 0.2, mat(0x2a3354), M.x, 3, M.z - 3.8);
  box(0.2, 6, 10, mat(0x323d66), M.x - 5.5, 3, M.z - 1);
  // window back wall
  mSet.win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.9), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x1b2a6b, emissiveIntensity: 1 }));
  mSet.win.position.set(M.x - 3.0, 2.9, M.z - 3.68); scene.add(mSet.win);
  box(2.6, 0.12, 0.1, mat(0xdddddd), M.x - 3.0, 1.9, M.z - 3.66); box(2.6, 0.12, 0.1, mat(0xdddddd), M.x - 3.0, 3.9, M.z - 3.66);
  // bed
  box(2.6, 0.45, 4.4, mat(0x5b3d2b), M.x, 0.25, M.z - 1.2);
  box(2.4, 0.3, 4.2, mat(0xf1f1f1), M.x, 0.6, M.z - 1.2);
  box(2.8, 1.6, 0.2, mat(0x5b3d2b), M.x, 0.8, M.z - 3.45);
  const pil = box(1.4, 0.22, 0.6, mat(0xffffff), M.x, 0.86, M.z - 2.85);
  mSet.blanket = box(2.5, 0.16, 2.9, mat(0xe0663f), M.x, 1.02, M.z - 0.55);
  // nightstand
  box(0.95, 0.8, 0.85, mat(0x8a6a4f), M.x + 1.95, 0.4, M.z - 2.8);
  
  mSet.lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.32, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xffe0a8, emissive: 0xffb45e, emissiveIntensity: 0, side: THREE.DoubleSide }));
  
  // dresser + poster
  box(1.6, 1.2, 0.7, mat(0x6e5440), M.x + 3.8, 0.6, M.z - 3.3);
  box(1.3, 0.9, 0.05, mat(0xf4a261), M.x + 3.8, 3.0, M.z - 3.68);
  // tool bag (he is a technician)
  box(0.9, 0.5, 0.45, mat(0x2b6cb0), M.x + 3.6, 1.45, M.z - 3.2);
  // phone glow + orb
  mSet.phoneLight = new THREE.PointLight(0x4ff0a0, 0, 4, 2); scene.add(mSet.phoneLight);
  const orb = new THREE.Group();
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ff0e0, emissiveIntensity: 2.2, flatShading: true }));
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 1), new THREE.MeshBasicMaterial({ color: 0x8ffff0, wireframe: true, transparent: true, opacity: .6 }));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.015, 8, 48), new THREE.MeshBasicMaterial({ color: 0x4ff0a0 }));
  ring.rotation.x = Math.PI / 2.3;
  orb.add(core, shell, ring); scene.add(orb);
  const orbLight = new THREE.PointLight(0x4ff0e0, 0, 6, 1.6); orb.add(orbLight);
  Object.assign(mSet, { orb, core, shell, ring, orbLight });
  mSet.zz = [textSprite('Z', '#cfe0ff'), textSprite('z', '#cfe0ff'), textSprite('Z', '#cfe0ff')];
  mSet.sunLight = new THREE.SpotLight(0xffc98a, 0, 20, 0.5, 0.6, 1); mSet.sunLight.position.set(M.x - 3.0, 4.5, M.z + 0.5 - 4.5);
  scene.add(mSet.sunLight); mSet.sunLight.target.position.set(M.x, 0.8, M.z - 0.5); scene.add(mSet.sunLight.target);
  mSet.hearts = [textSprite('✓', '#4ff0a0', 170)];
}
// Marcos: pivot at hips
const marcos = makePerson({ shirt: 0xf08a24, pants: 0x354052, skin: 0x8d5a3b, hair: 0x15100c });
const marcosPivot = new THREE.Group(); scene.add(marcosPivot);
marcosPivot.position.set(M.x, 1.12, M.z - 1.45);
scene.remove(marcos.root); marcosPivot.add(marcos.root);
const marcosPhone = makePhone(0x0b141a);

// ======================================================================
// SET C — CTA
// ======================================================================
const C = V(80, 0, 0);
const cSet = {};
{
  const big = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.4, 4.8, 0.28), mat(0x111318, { roughness: .3, metalness: .5 }));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 4.45), new THREE.MeshStandardMaterial({ color: 0x000, emissive: 0x0b141a, emissiveIntensity: 1 }));
  scr.position.z = 0.15; big.add(body, scr);
  const bm = [0x005c4b, 0x202c33, 0x005c4b, 0x202c33];
  bm.forEach((c, i) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.5, 0.06), new THREE.MeshStandardMaterial({ color: 0x000, emissive: c, emissiveIntensity: 1.3 }));
    b.position.set(i % 2 ? -0.32 : 0.32, 1.3 - i * 0.75, 0.18); big.add(b);
  });
  big.position.set(C.x, 3.2, C.z); scene.add(big); cSet.big = big;
  const pg = new THREE.BufferGeometry(); const pp = [];
  for (let i = 0; i < 260; i++) pp.push(C.x + (rnd() - .5) * 18, rnd() * 12, C.z - 2 - rnd() * 14);
  pg.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3));
  cSet.pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x4ff0a0, size: .08, transparent: true, opacity: .8 }));
  scene.add(cSet.pts);
  const ringG = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.03, 8, 96), new THREE.MeshBasicMaterial({ color: 0x4ff0a0 }));
  ringG.position.set(C.x, 3.2, C.z - 0.6); scene.add(ringG); cSet.ring = ringG;
  const cl = new THREE.PointLight(0x4ff0a0, 30, 14, 1.5); cl.position.set(C.x, 4, C.z + 3); scene.add(cl);
}

// ======================================================================
// TIMELINE
// ======================================================================
const SHOTS = [
  { a: 0.0, b: 4.6, set: 'E', from: [V(-80, 14, 72), V(-80, 22, 5)], to: [V(-80, 10.5, 24), V(-80, 7.2, 5)] },
  { a: 4.6, b: 9.0, set: 'L', from: [V(3.2, 3.0, 7.5), V(0, 0.6, -2)], to: [V(1.6, 2.5, 5.0), V(0, 0.7, -2)] },
  { a: 9.0, b: 13.0, set: 'M', from: [V(26.2, 4.2, 2.4), V(30.8, 0.5, -2.0)], to: [V(26.9, 3.5, 1.2), V(30.8, 0.6, -2.0)] },
  { a: 13.0, b: 17.0, set: 'L', from: [V(-2.2, 2.6, 4.6), V(0, 0.6, -2)], to: [V(-1.4, 2.3, 3.4), V(0, 0.7, -2)] },
  { a: 17.0, b: 21.0, set: 'M', from: [V(31.8, 3.6, 4.8), V(30.3, 0.9, -1.6)], to: [V(31.4, 3.2, 3.8), V(30.3, 1.0, -1.6)] },
  { a: 21.0, b: 23.4, set: 'M', from: [V(31.4, 3.2, 3.8), V(30.3, 1.0, -1.6)], to: [V(33.5, 5.8, 7.5), V(30.3, 0.4, -1.6)] },
  { a: 23.4, b: 27.6, set: 'L', from: [V(2.6, 2.7, 5.6), V(0, 0.6, -2)], to: [V(1.5, 2.4, 4.0), V(0, 0.7, -2)] },
  { a: 27.6, b: 32.0, set: 'M', from: [V(26.4, 3.6, 1.6), V(31.0, 0.6, -2.4)], to: [V(27.4, 2.9, 0.0), V(31.2, 0.7, -2.6)] },
  { a: 32.0, b: 36.0, set: 'M', from: [V(28.3, 2.5, -0.5), V(31.6, 0.9, -2.8)], to: [V(28.8, 2.3, -1.2), V(31.6, 1.0, -2.8)] },
  { a: 36.0, b: 40.6, set: 'M', from: [V(31.8, 4.0, 5.4), V(30.2, 1.2, -1.6)], to: [V(31.2, 3.5, 4.2), V(30.2, 1.3, -1.6)] },
  { a: 40.6, b: 45.0, set: 'C', orbit: true },
];
const CUTS = [4.6, 9.0, 13.0, 17.0, 23.4, 27.6, 32.0, 36.0, 40.6];

const CAPTIONS = [
  [0.25, 4.5, 'Ele chamou às <span class="y">22h47</span>.'],
  [4.8, 8.9, 'O ar parou.<br>Ele precisa pra <span class="y">amanhã cedo</span>.'],
  [9.2, 12.9, 'Você estava<br>dormindo.<span class="sub">E ninguém respondeu.</span>'],
  [13.2, 16.9, 'Ele já comprou do<br><span class="r">seu concorrente</span>.'],
  [17.2, 19.4, 'Você respondeu<br>às <span class="y">8h</span>.'],
  [19.6, 21.0, 'Não foi preço.<br><span class="r">Foi demora.</span>'],
  [21.2, 23.3, 'A mesma noite.<br><span class="g">Com IA.</span>'],
  [23.6, 27.5, 'Ela responde<br><span class="g">na hora</span>.'],
  [27.8, 31.8, 'Pergunta o essencial:<br><span class="g">serviço, bairro, horário</span>.'],
  [32.1, 34.2, 'E te entrega<br><span class="g">tudo resumido</span>.'],
  [34.4, 35.9, 'Sem menu de “digite 1”.<br>Sem robô fingindo ser gente.'],
  [36.2, 38.3, 'Você continua<br>vendendo.'],
  [38.4, 40.5, 'Só para de perder cliente<br><span class="g">enquanto dorme</span>.'],
];

const PANELS = [
  { a: 5.4, b: 13.0, av: 'M', nm: 'Marcos Refrigeração', st: 'visto por último hoje às 21:10', msgs: 'A' },
  { a: 13.2, b: 17.0, av: 'F', nm: 'Frio Já Climatização', st: 'online', msgs: 'B', avc: '#7c5cff' },
  { a: 17.5, b: 21.0, av: 'M', nm: 'Marcos Refrigeração', st: 'online', msgs: 'A' },
  { a: 23.6, b: 31.9, av: 'M', nm: 'Marcos Refrigeração', st: 'online · assistente virtual', msgs: 'C' },
];
const MSGS = {
  A: [
    { t: 6.0, s: 'out', x: 'Boa noite! O ar aqui de casa parou. Vocês conseguem vir amanhã cedo?', tm: '22:47 ✓✓' },
    { t: 10.8, s: 'out', x: 'Oi? Tá muito calor aqui...', tm: '22:58 ✓✓' },
    { t: 11.9, s: 'sys', x: 'sem resposta' },
    { t: 18.4, s: 'in', x: 'Bom dia, Lucas! Consigo sim, que horas fica bom?', tm: '08:02' },
    { t: 19.6, s: 'out', x: 'Ah, já fechei com outra empresa ontem. Obrigado!', tm: '08:03 ✓✓' },
  ],
  B: [
    { t: 13.5, s: 'out', x: 'Boa noite! Vocês atendem amanhã cedo? Meu ar parou.', tm: '23:01 ✓✓' },
    { t: 14.3, s: 'in', x: 'Boa noite! Atendemos sim. Te encaixo às 8h. Fechado?', tm: '23:01' },
    { t: 15.3, s: 'out', x: 'Fechado!', tm: '23:02 ✓✓' },
  ],
  C: [
    { t: 24.0, s: 'out', x: 'Boa noite! O ar aqui de casa parou. Vocês conseguem vir amanhã cedo?', tm: '22:47 ✓✓' },
    { t: 24.9, s: 'in', tag: 'ASSISTENTE VIRTUAL', x: 'Oi, Lucas! Sou a assistente da Marcos Refrigeração. Já te ajudo a agendar. Qual é o problema?', tm: '22:47' },
    { t: 26.2, s: 'out', x: 'Split de 12 mil parou de gelar.', tm: '22:48 ✓✓' },
    { t: 27.2, s: 'in', tag: 'ASSISTENTE VIRTUAL', x: 'Entendi! Qual é o seu bairro?', tm: '22:48' },
    { t: 28.1, s: 'out', x: 'Jardim América.', tm: '22:48 ✓✓' },
    { t: 29.1, s: 'in', tag: 'ASSISTENTE VIRTUAL', x: 'Tenho 8h30 amanhã. Fica bom? O Marcos confirma logo cedo.', tm: '22:48' },
    { t: 30.3, s: 'out', x: 'Perfeito!', tm: '22:49 ✓✓' },
  ],
};

// audio events exported for the soundtrack
window.EVENTS = [];
for (const k of ['A', 'B', 'C']) for (const m of MSGS[k]) window.EVENTS.push({ t: m.t, type: m.s === 'sys' ? 'sys' : m.s });
window.EVENTS.push(
  { t: 9.6, type: 'buzz' }, { t: 11.0, type: 'buzz' }, { t: 21.0, type: 'rewind' }, { t: 32.1, type: 'chime' },
  { t: 34.9, type: 'strike' }, { t: 37.6, type: 'chime' }, { t: 40.7, type: 'hit' }, { t: 15.4, type: 'sad' }, { t: 19.7, type: 'sad' },
  ...CUTS.map(t => ({ t, type: 'cut' })),
);
window.DAY = [[17.0, 21.0], [36.0, 40.6]];

function clockAt(t) {
  const fmt = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const T = (h, m) => h * 60 + m;
  if (t < 9) return fmt(T(22, 47));
  if (t < 13) return fmt(lerp(T(22, 47), T(22, 58), ease(seg(t, 9.3, 11))));
  if (t < 17) return fmt(lerp(T(22, 58), T(23, 2), seg(t, 13, 16)));
  if (t < 21) return fmt(T(8, 2) + (t > 19.5 ? 1 : 0));
  if (t < 23.4) { const k = easeIO(seg(t, 21, 23.2)); return fmt(lerp(T(8, 3) + 1440, T(22, 47) + 0, k)); }
  if (t < 36) return fmt(lerp(T(22, 47), T(22, 50), seg(t, 24, 31)));
  return fmt(T(7, 58) + Math.floor(seg(t, 36, 40) * 4));
}
function dayAmount(t) {
  if (t >= 17 && t < 21) return ease(seg(t, 17, 17.4));
  if (t >= 21 && t < 23.4) return 1 - ease(seg(t, 21.2, 22.6));
  if (t >= 36 && t < 40.6) return ease(seg(t, 36, 36.6));
  return 0;
}

// ======================================================================
// RENDER AT TIME t
// ======================================================================
const nightSky = new THREE.Color(0x070b1c), daySky = new THREE.Color(0xffd7a0);
function camAt(t) {
  const s = SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const k = easeIO(seg(t, s.a, s.b));
  if (s.orbit) {
    const ang = lerp(-0.5, 0.35, ease(seg(t, s.a, s.b)));
    camera.position.set(C.x + Math.sin(ang) * 17, 4.6, C.z + Math.cos(ang) * 17);
    camera.lookAt(C.x, 6.3, C.z);
    return s;
  }
  camera.position.lerpVectors(s.from[0], s.to[0], k);
  const look = new THREE.Vector3().lerpVectors(s.from[1], s.to[1], k);
  camera.lookAt(look);
  return s;
}

function poseLucas(t) {
  const P = lucas;
  // seated
  P.legs.forEach(l => { l.thigh.rotation.x = -Math.PI / 2; l.knee.rotation.x = Math.PI / 2; });
  const hot = (t < 15.4) || (t >= 23.4 && t < 25.2);
  const happy = (t >= 15.4 && t < 17.2) || (t >= 25.2);
  // right arm holds phone
  P.armR.rotation.set(-0.85, 0, 0.3);
  // left arm: fanning when hot, raised when happy
  if (happy) {
    const k = ease(seg(t, t < 20 ? 15.4 : 25.2, (t < 20 ? 15.4 : 25.2) + .4));
    P.armL.rotation.set(0, 0, lerp(-0.15, -2.6, k) + Math.sin(t * 9) * 0.12 * k);
  } else {
    P.armL.rotation.set(-1.4 + Math.sin(t * 14) * 0.35, 0, -0.35 + Math.sin(t * 14) * 0.15);
  }
  P.head.rotation.x = happy ? -0.05 + Math.sin(t * 6) * 0.04 : 0.28 + Math.sin(t * 2) * 0.03;
  P.head.rotation.z = happy ? Math.sin(t * 5) * .08 : 0;
  P.root.position.y = 0.72 + (happy ? Math.abs(Math.sin(t * 7)) * 0.08 : 0);
  P.mouth.rotation.z = happy ? Math.PI : 0;
  P.mouth.position.y = happy ? -0.13 : -0.17;
  // phone in front of chest
  const r = P.root;
  lucasPhone.g.position.set(r.position.x + 0.14, r.position.y + 0.5, r.position.z + 0.66);
  lucasPhone.g.rotation.set(-1.15, 0.1, 0);
  const lit = (t > 5.6 && t < 17) || t > 23.6;
  lucasPhone.scr.material.emissive.setHex(lit ? 0x2fbf86 : 0x0b141a);
  lucasPhone.scr.material.emissiveIntensity = lit ? 1.4 : .5;
  // sweat
  drops.forEach((d, i) => {
    const ph = (t * 0.9 + i * 0.37) % 1;
    d.visible = hot;
    const ang = i * 1.3;
    d.position.set(r.position.x + Math.cos(ang) * 0.42, r.position.y + 1.75 - ph * 0.9, r.position.z + 0.1 + Math.sin(ang) * 0.3);
    d.material.opacity = 1;
  });
  // wall clock hands
  const mins = (() => { const s = clockAt(t).split(':'); return (+s[0]) * 60 + (+s[1]); })();
  lucasSet.hand1.position.copy(lucasSet.clockC); lucasSet.hand2.position.copy(lucasSet.clockC);
  const ha = -(mins / 720) * Math.PI * 2, ma = -((mins % 60) / 60) * Math.PI * 2;
  lucasSet.hand1.rotation.z = ha; lucasSet.hand2.rotation.z = ma;
  lucasSet.hand1.position.x += -Math.sin(ha) * 0.12; lucasSet.hand1.position.y += Math.cos(ha) * 0.12;
  lucasSet.hand2.position.x += -Math.sin(ma) * 0.15; lucasSet.hand2.position.y += Math.cos(ma) * 0.15;
  lucasSet.acWarn.position.y = 3.95 + Math.sin(t * 5) * 0.06;
  lucasSet.acWarn.material.opacity = 0.6 + 0.4 * Math.abs(Math.sin(t * 4));
}

function poseMarcos(t) {
  // sit amount
  let sit = 0;
  if (t >= 17 && t < 21) sit = ease(seg(t, 17.4, 18.2));
  else if (t >= 21 && t < 23.4) sit = 1 - ease(seg(t, 21.1, 22.3));
  else if (t >= 36) sit = ease(seg(t, 36.5, 37.3));
  marcosPivot.rotation.x = lerp(-Math.PI / 2, -0.12, sit);
  marcos.legs.forEach(l => { l.thigh.rotation.x = lerp(0, -Math.PI / 2 + 0.12, sit); l.knee.rotation.x = 0; });
  const breath = Math.sin(t * 2.2) * 0.02 * (1 - sit);
  marcos.root.scale.set(1, 1, 1 + breath);
  // eyes closed when sleeping
  marcos.eyes.forEach(e => { e.scale.y = sit > .5 ? 1 : 0.18; });
  const sad = (t >= 19.7 && t < 21);
  const cheer = t >= 38.4;
  marcos.mouth.rotation.z = sad ? 0 : Math.PI;
  marcos.mouth.position.y = sad ? -0.17 : -0.13;
  marcos.head.rotation.x = sad ? 0.4 : (sit > .5 ? 0.25 : 0);
  // arms
  if (sit < .5) { marcos.armL.rotation.set(0, 0, 0.12); marcos.armR.rotation.set(0, 0, -0.12); }
  else if (cheer) {
    const k = ease(seg(t, 38.4, 38.8));
    marcos.armL.rotation.set(0, 0, lerp(-0.2, -2.7, k) + Math.sin(t * 8) * .1);
    marcos.armR.rotation.set(0, 0, lerp(0.2, 2.7, k) - Math.sin(t * 8) * .1);
    marcos.head.rotation.x = -0.1;
  } else { marcos.armL.rotation.set(-0.9, 0, 0.25); marcos.armR.rotation.set(-1.15, 0, -0.25); }
  // phone: nightstand or hand
  const ns = V(M.x + 1.75, 0.83, M.z - 2.65);
  const inHand = V(M.x - 0.02, 1.72, M.z - 0.78);
  const holding = sit > .6 && !cheer;
  if (holding) { marcosPhone.g.position.copy(inHand); marcosPhone.g.rotation.set(-1.0, 0, 0); }
  else if (cheer) { marcosPhone.g.position.set(M.x + 0.9, 1.08, M.z - 0.6); marcosPhone.g.rotation.set(-Math.PI / 2, 0, 0.3); }
  else { marcosPhone.g.position.copy(ns); marcosPhone.g.rotation.set(-Math.PI / 2, 0, 0.4); }
  // buzz pulses (act 1)
  let glow = 0;
  for (const bt of [9.6, 11.0]) { const k = seg(t, bt, bt + 1.0); if (k > 0 && k < 1) { glow = Math.max(glow, Math.sin(k * Math.PI)); marcosPhone.g.position.x += Math.sin(t * 90) * 0.02; } }
  const ai = t >= 24.0 && t < 36;
  if (ai) glow = Math.max(glow, 0.55 + 0.25 * Math.sin(t * 6));
  if (holding) glow = 0.8;
  marcosPhone.scr.material.emissive.setHex(ai ? 0x2fd6c0 : 0x2fbf86);
  marcosPhone.scr.material.emissiveIntensity = 0.3 + glow * 2;
  mSet.phoneLight.position.copy(marcosPhone.g.position).add(V(0, 0.4, 0));
  mSet.phoneLight.intensity = glow * 6;
  // orb
  const orbOn = (t >= 24.2 && t < 36.6) ? ease(seg(t, 24.2, 25.2)) * (1 - ease(seg(t, 36.0, 36.6))) : 0;
  mSet.orb.visible = orbOn > 0.01;
  mSet.orb.scale.setScalar(orbOn);
  mSet.orb.position.set(ns.x - 0.05, ns.y + 0.25 + orbOn * 0.55 + Math.sin(t * 2.5) * 0.06, ns.z + 0.1);
  mSet.core.rotation.set(t * 0.8, t * 1.3, 0); mSet.shell.rotation.set(-t * 0.5, t * 0.7, 0); mSet.ring.rotation.z = t * 2;
  mSet.orbLight.intensity = orbOn * 10;
  // Zzz
  const sleeping = sit < 0.2 && dayAmount(t) < 0.5;
  mSet.zz.forEach((z, i) => {
    const ph = (t * 0.45 + i / 3) % 1;
    z.visible = sleeping;
    z.position.set(M.x + 0.3 + ph * 0.8, 1.6 + ph * 1.4, M.z - 2.9);
    const sc = 0.25 + ph * 0.35; z.scale.set(sc, sc, sc);
    z.material.opacity = Math.sin(ph * Math.PI);
  });
  const ck = t >= 37.5 ? ease(seg(t, 37.5, 38.0)) : 0;
  mSet.hearts[0].visible = false;
  mSet.hearts[0].position.set(M.x, 3.3 + Math.sin(t * 3) * 0.06, M.z - 1.35);
  mSet.hearts[0].scale.setScalar(ck * 0.9);
}

function lighting(t, set) {
  const d = dayAmount(t);
  const centers = { E, L, M, C };
  const cc = centers[set];
  sun.target.position.set(cc.x, 0, cc.z - 1);
  sun.position.set(cc.x + lerp(-6, -8, d), lerp(12, 9, d), cc.z + lerp(8, 2, d));
  sun.color.setHex(d > 0 ? 0xffd2a0 : 0x9fb4ff).lerp(new THREE.Color(0xffd2a0), d);
  sun.intensity = set === 'E' ? 0.6 : lerp(1.1, 2.6, d);
  hemi.intensity = lerp(0.55, 1.2, d);
  hemi.color.setHex(0x9fb4ff).lerp(new THREE.Color(0xfff0d8), d);
  scene.background = nightSky.clone().lerp(daySky, d);
  mSet.win.material.emissive.setHex(0x1b2a6b).lerp(new THREE.Color(0xfff1c9), d);
  mSet.win.material.emissiveIntensity = lerp(1, 2.2, d);
  mSet.sunLight.intensity = d * 40;
  scene.fog = set === 'E' ? new THREE.Fog(0x070b1c, 40, 160) : null;
  renderer.toneMappingExposure = set === 'C' ? 1.0 : lerp(1.0, 1.15, d);
}

// ---------- DOM overlays ----------
let lastPanelKey = '';
function overlays(t) {
  // caption
  const cap = CAPTIONS.find(c => t >= c[0] && t < c[1]);
  const ce = $('caption');
  if (cap) {
    if (ce.dataset.k !== cap[2]) { ce.innerHTML = cap[2]; ce.dataset.k = cap[2]; }
    const k = Math.min(seg(t, cap[0], cap[0] + 0.25), 1 - seg(t, cap[1] - 0.2, cap[1]));
    ce.style.opacity = k; ce.style.transform = `translateY(${(1 - ease(seg(t, cap[0], cap[0] + 0.3))) * 30}px) scale(${0.96 + 0.04 * ease(seg(t, cap[0], cap[0] + 0.3))})`;
  } else ce.style.opacity = 0;
  if (t >= 40.6) ce.style.opacity = 0;

  // clock
  const ck = $('clock');
  ck.classList.toggle('hide', t >= 40.6);
  $('clockT').textContent = clockAt(t);
  const d = dayAmount(t) > 0.5;
  ck.classList.toggle('night', !d);
  $('clockL').textContent = d ? 'manhã' : 'noite';
  $('badge').classList.toggle('hide', t >= 40.6);

  // chat
  const p = PANELS.find(p => t >= p.a && t < p.b);
  const chat = $('chat');
  if (p) {
    chat.classList.remove('hide');
    const k = Math.min(ease(seg(t, p.a, p.a + 0.35)), 1 - ease(seg(t, p.b - 0.25, p.b)));
    chat.style.opacity = k; chat.style.transform = `translateY(${(1 - k) * 80}px)`;
    const visible = MSGS[p.msgs].filter(m => t >= m.t && !(p.msgs === 'A' && p.a > 17 && false));
    const key = p.nm + p.st + visible.length;
    if (key !== lastPanelKey) {
      lastPanelKey = key;
      $('chatNm').textContent = p.nm; $('chatSt').textContent = p.st; $('chatAv').textContent = p.av;
      $('chatAv').style.background = p.avc || '#3b8b6e';
      $('chatBody').innerHTML = visible.map((m, i) => m.s === 'sys' ? `<div class="sys" data-t="${m.t}">${m.x}</div>` :
        `<div class="msg ${m.s}" data-t="${m.t}">${m.tag ? `<span class="tag">${m.tag}</span><br>` : ''}${m.x}<span class="tm">${m.tm}</span></div>`).join('');
    }
    // typing indicator for AI reply speed / pop animation
    for (const el of $('chatBody').children) {
      const mt = +el.dataset.t; const pk = ease(seg(t, mt, mt + 0.22));
      el.style.transform = `scale(${0.6 + 0.4 * pk})`; el.style.opacity = pk;
    }
  } else { chat.classList.add('hide'); lastPanelKey = ''; }
  // status text for act1 morning
  if (p && p.msgs === 'A' && t > 17) $('chatSt').textContent = 'online';

  // summary
  const sm = $('summary');
  if (t >= 32.0 && t < 34.3) {
    sm.classList.remove('hide');
    const k = Math.min(ease(seg(t, 32.0, 32.4)), 1 - ease(seg(t, 34.0, 34.3)));
    sm.style.opacity = k; sm.style.transform = `translateY(${(1 - k) * 100}px) scale(${0.9 + 0.1 * k})`;
  } else sm.classList.add('hide');
  // menu strike
  const mn = $('menu');
  if (t >= 34.3 && t < 36.0) {
    mn.classList.remove('hide');
    const k = Math.min(ease(seg(t, 34.3, 34.6)), 1 - ease(seg(t, 35.7, 36.0)));
    mn.style.opacity = k;
    const sk = ease(seg(t, 34.8, 35.2));
    $('strike').style.width = (sk * 740) + 'px';
    mn.style.filter = `grayscale(${sk})`;
  } else mn.classList.add('hide');
  // notif
  const nt = $('notif');
  if (t >= 37.5 && t < 40.5) {
    nt.classList.remove('hide');
    const k = Math.min(ease(seg(t, 37.5, 37.9)), 1 - ease(seg(t, 40.2, 40.5)));
    nt.style.opacity = k; nt.style.transform = `translateY(${(1 - k) * -60}px)`;
    nt.style.top = '1450px';
  } else nt.classList.add('hide');
  // rewind
  const rw = t >= 21.0 && t < 23.2;
  $('rewind').classList.toggle('hide', !rw);
  $('rwicon').classList.toggle('hide', !(t >= 21.0 && t < 22.8));
  if (rw) { $('rwicon').style.opacity = 0.6 + 0.4 * Math.abs(Math.sin(t * 8)); $('rewind').style.transform = `translateY(${(t * 400) % 7}px)`; }
  renderer.domElement.style.filter = rw ? `saturate(${0.4}) hue-rotate(${Math.sin(t * 20) * 8}deg) contrast(1.15)` : 'none';
  // CTA
  const cta = $('cta');
  if (t >= 40.6) {
    cta.classList.remove('hide');
    const kids = cta.children;
    const delays = [40.8, 41.1, 41.6, 42.0, 42.2];
    [...kids].forEach((el, i) => {
      const k = ease(seg(t, delays[i], delays[i] + 0.35));
      el.style.opacity = k;
      el.style.transform = i === 1 ? `scale(${0.7 + 0.3 * k + Math.sin(t * 4) * 0.02 * k})` : `translateY(${(1 - k) * 40}px)`;
    });
    $('ctaArrow').style.transform = `translateY(${Math.abs(Math.sin(t * 4)) * 40}px)`;
    $('ctaArrow').style.opacity = ease(seg(t, 42.0, 42.3));
  } else cta.classList.add('hide');
  // fades at cuts
  let f = 0;
  for (const c of CUTS) { const dt = t - c; if (dt > -0.18 && dt < 0.22) f = Math.max(f, dt < 0 ? seg(dt, -0.18, 0) : 1 - seg(dt, 0, 0.22)); }
  if (t < 0.25) f = Math.max(f, 1 - seg(t, 0, 0.25));
  if (t > 44.5) f = Math.max(f, seg(t, 44.5, 45));
  $('fade').style.opacity = f;
}

function renderAt(t) {
  const s = camAt(t);
  lighting(t, s.set);
  poseLucas(t);
  poseMarcos(t);
  // CTA set animation
  cSet.big.rotation.y = Math.sin(t * 0.8) * 0.35; cSet.big.position.y = 3.6 + Math.sin(t * 1.6) * 0.15;
  cSet.ring.rotation.z = t * 0.3; cSet.pts.rotation.y = t * 0.05;
  if (s.set === 'C') { scene.background = new THREE.Color(0x05110c); }
  overlays(t);
  renderer.render(scene, camera);
}
window.renderAt = renderAt;
window.DURATION = DURATION;
document.fonts.ready.then(() => { renderAt(0); window.READY = true; });
