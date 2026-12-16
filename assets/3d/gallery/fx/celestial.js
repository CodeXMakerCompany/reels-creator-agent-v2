// Celestial v2 (director, 2026-12-11): planets and stars redrawn in the cel + ink medium with real features.
// Works on elements built by the reels' own code: swaps hand-painted textures, reshapes the asteroid, adds rings,
// sunspots and a hand-cut corona. Faces, sizes and palettes are kept. Seeded; animation is f(t).
import * as THREE from "three";
import { mulberry32 } from "./fx.js";

const INK = "#21004a";
const inkMat = new THREE.MeshBasicMaterial({ color: 0x21004a, side: THREE.BackSide });
function tex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = THREE.RepeatWrapping; return t; }
// a wobbly closed blob, the way a person draws a continent or a crater
function blob(g, x, y, rx, ry, r, n = 14, wob = 0.28) {
  g.beginPath();
  for (let k = 0; k <= n; k++) { const a = (k / n) * Math.PI * 2, f = 1 + (r() - 0.5) * 2 * wob; const px = x + Math.cos(a) * rx * f, py = y + Math.sin(a) * ry * f; k ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.closePath();
}

// ---------- textures (1024 x 512 equirect, drawn like gouache with ink edges) ----------
export const earthTexV2 = () => tex(1024, 512, (g, w, h) => {
  const r = mulberry32(7);
  g.fillStyle = "#3fa9e0"; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 40; k++) { g.fillStyle = k % 2 ? "rgba(255,255,255,0.10)" : "rgba(20,60,140,0.12)"; blob(g, r() * w, 60 + r() * 390, 40 + r() * 120, 10 + r() * 30, r, 10, 0.2); g.fill(); } // ocean depth patches
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 2; g.lineCap = "round"; // little wave strokes
  for (let k = 0; k < 70; k++) { const x = r() * w, y = 40 + r() * 430; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y - 4, x + 12, y); g.quadraticCurveTo(x + 18, y + 4, x + 24, y); g.stroke(); }
  const lands = [[200, 190, 120, 80], [300, 330, 60, 95], [560, 170, 150, 70], [600, 300, 70, 85], [820, 340, 75, 45], [760, 200, 60, 40], [120, 380, 40, 30]];
  for (const [x, y, rx, ry] of lands) {
    const rr = mulberry32(x + y);
    g.fillStyle = "#6cc96a"; blob(g, x, y, rx, ry, rr, 18, 0.32); g.fill();
    g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
    g.fillStyle = "#8fdc7a"; blob(g, x - rx * 0.2, y - ry * 0.2, rx * 0.5, ry * 0.4, rr, 10, 0.3); g.fill(); // lighter lowlands
    g.fillStyle = "#e9c27a"; blob(g, x + rx * 0.25, y + ry * 0.15, rx * 0.28, ry * 0.25, rr, 9, 0.35); g.fill(); // desert
    g.fillStyle = "#4f9f58"; for (let j = 0; j < 4; j++) { blob(g, x + (rr() - 0.5) * rx, y + (rr() - 0.5) * ry, 6 + rr() * 8, 4 + rr() * 6, rr, 7, 0.3); g.fill(); } // forests
  }
  g.fillStyle = "#f6fbff"; g.fillRect(0, 0, w, 26); g.fillRect(0, h - 30, w, 30); // ice caps
  g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, 26 + Math.sin(x * 0.05) * 5); g.stroke();
  g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, h - 30 + Math.sin(x * 0.04 + 1) * 5); g.stroke();
});
export const jupiterTexV2 = () => tex(1024, 512, (g, w, h) => {
  const r = mulberry32(13);
  const bands = ["#f3dcbc", "#d9955e", "#f6e6cc", "#c47a4a", "#efd2a8", "#e0a774", "#f6e6cc", "#b86a40", "#f0d8b4", "#dba070", "#f3dcbc"];
  const bh = h / bands.length;
  bands.forEach((c, k) => { // wavy band edges, festoons
    g.fillStyle = c; g.beginPath(); g.moveTo(0, k * bh - 6);
    for (let x = 0; x <= w; x += 8) g.lineTo(x, k * bh + Math.sin(x * 0.025 + k * 1.7) * 6 + Math.sin(x * 0.07 + k) * 2);
    g.lineTo(w, (k + 1) * bh + 8); g.lineTo(0, (k + 1) * bh + 8); g.closePath(); g.fill();
  });
  g.strokeStyle = "rgba(33,0,74,0.35)"; g.lineWidth = 2;
  for (let k = 1; k < bands.length; k++) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, k * bh + Math.sin(x * 0.025 + k * 1.7) * 6); g.stroke(); }
  for (let k = 0; k < 14; k++) { g.fillStyle = "rgba(255,255,255,0.55)"; blob(g, r() * w, 40 + r() * 430, 10 + r() * 14, 5 + r() * 5, r, 9, 0.2); g.fill(); } // white ovals
  const sx = 680, sy = 330; // Great Red Spot with swirl lines
  g.fillStyle = "#d9674a"; blob(g, sx, sy, 62, 30, r, 16, 0.08); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
  g.strokeStyle = "#f2a07a"; g.lineWidth = 4; for (let k = 1; k <= 3; k++) { g.beginPath(); g.ellipse(sx, sy, 62 - k * 15, 30 - k * 7, 0, 0.3, Math.PI * 1.6); g.stroke(); }
});
export const marsTexV2 = () => tex(1024, 512, (g, w, h) => {
  const r = mulberry32(21);
  g.fillStyle = "#df6c45"; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 24; k++) { g.fillStyle = k % 3 ? "#c2553a" : "#ee8a5e"; blob(g, r() * w, 60 + r() * 390, 30 + r() * 90, 12 + r() * 36, r, 12, 0.35); g.fill(); } // dark/light terrain
  g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = "round"; // Valles Marineris
  g.beginPath(); g.moveTo(330, 270); g.bezierCurveTo(420, 255, 520, 290, 640, 268); g.stroke();
  g.strokeStyle = "#a8402c"; g.lineWidth = 9; g.globalAlpha = 0.6; g.stroke(); g.globalAlpha = 1;
  for (let k = 0; k < 34; k++) { // craters: ink rim, shadow crescent, sunlit lip
    const x = r() * w, y = 50 + r() * 410, cr = 5 + Math.pow(r(), 2) * 26;
    g.fillStyle = "#b9533a"; g.beginPath(); g.arc(x, y, cr, 0, Math.PI * 2); g.fill();
    g.strokeStyle = INK; g.lineWidth = cr > 14 ? 3 : 2; g.stroke();
    g.strokeStyle = "#ffb08a"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, cr * 0.82, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  }
  g.fillStyle = "#fff4ec"; blob(g, w / 2, 0, w * 0.6, 30, r, 24, 0.15); g.fill(); g.fillRect(0, 0, w, 14); // polar cap
  g.fillStyle = "#c8503a"; blob(g, 210, 300, 34, 26, r, 12, 0.1); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); // Olympus Mons
  g.fillStyle = "#f29a6b"; blob(g, 210, 300, 14, 10, r, 10, 0.1); g.fill();
});
const ringTex = () => tex(512, 8, (g, w) => { // radial bands with Cassini-like gaps (alpha)
  const r = mulberry32(3);
  for (let x = 0; x < w; x++) { const u = x / w, gap = (u > 0.55 && u < 0.6) || (u > 0.82 && u < 0.84); const a = gap ? 0 : 0.55 + 0.4 * Math.abs(Math.sin(u * 40 + r())); const c = u < 0.3 ? [255, 214, 140] : u < 0.7 ? [255, 201, 77] : [246, 228, 190]; g.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${a})`; g.fillRect(x, 0, 1, 8); }
});
const coronaTex = (seed) => tex(512, 512, (g, w) => { // hand-cut flame petals
  const r = mulberry32(seed); g.translate(w / 2, w / 2);
  for (let k = 0; k < 22; k++) {
    const a = (k / 22) * Math.PI * 2 + (r() - 0.5) * 0.15, len = w * (0.3 + r() * 0.17), wd = 0.11 + r() * 0.06;
    g.fillStyle = `rgba(255,${200 + Math.floor(r() * 50)},${120 + Math.floor(r() * 80)},0.55)`;
    g.beginPath(); g.moveTo(Math.cos(a - wd) * w * 0.2, Math.sin(a - wd) * w * 0.2);
    g.quadraticCurveTo(Math.cos(a - wd * 0.3) * len * 0.8, Math.sin(a - wd * 0.3) * len * 0.8, Math.cos(a) * len, Math.sin(a) * len);
    g.quadraticCurveTo(Math.cos(a + wd * 0.3) * len * 0.8, Math.sin(a + wd * 0.3) * len * 0.8, Math.cos(a + wd) * w * 0.2, Math.sin(a + wd) * w * 0.2);
    g.closePath(); g.fill();
  }
});

// ---------- star extras: sunspots, corona ----------
function addStarExtras(star, R, tint, seed, { corona = true } = {}) {
  const r = mulberry32(seed);
  // no prominences: pulsing loops out of the limb read as stray growths (director, 2026-12-11)
  // sunspots: dark flattened discs on the upper and side surface (never over the face)
  const spotMat = new THREE.MeshBasicMaterial({ color: tint === "red" ? 0x7a1f2a : 0x9a4a12, transparent: true, opacity: 0.75, depthWrite: false });
  for (let k = 0; k < 5; k++) {
    const th = 0.5 + r() * 0.5, ph = (r() < 0.5 ? -1 : 1) * (0.9 + r() * 1.4), n = new THREE.Vector3(Math.sin(ph) * Math.cos(th), Math.sin(th) * (r() < 0.5 ? 1 : -1) * 0.8, Math.cos(ph) * Math.cos(th)).normalize();
    const s = new THREE.Mesh(new THREE.CircleGeometry(R * (0.05 + r() * 0.06), 10), spotMat); s.position.copy(n).multiplyScalar(R * 1.004); s.lookAt(n.clone().multiplyScalar(2 * R)); s.scale.y = 0.75; star.add(s);
  }
  let cor = null;
  if (corona) { cor = new THREE.Sprite(new THREE.SpriteMaterial({ map: coronaTex(seed), color: tint === "red" ? 0xff7a5a : 0xffd27a, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })); cor.scale.setScalar(R * 3.6); cor.renderOrder = -2; star.add(cor); }
  return (t) => {
    if (cor) { cor.material.rotation = t * 0.05; cor.material.opacity = 0.5 + 0.1 * Math.sin(t * 1.3 + seed); }
  };
}

// ---------- asteroid: lumpy, cratered body from the same icosahedron ----------
function lumpy(radius, seed) {
  const geo = new THREE.IcosahedronGeometry(radius, 4), p = geo.attributes.position, r = mulberry32(seed);
  const bumps = Array.from({ length: 9 }, () => [new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), 0.35 + r() * 0.4, (r() - 0.35) * 0.22]); // [dir, width, height]
  const craters = Array.from({ length: 6 }, () => [new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), 0.18 + r() * 0.15]);
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize(); let h = 1;
    for (const [d, wd, ht] of bumps) h += ht * Math.exp(-Math.pow(1 - v.dot(d), 2) / (wd * wd * 0.1));
    for (const [d, cr] of craters) { const x = Math.acos(Math.min(1, v.dot(d))) / cr; if (x < 1.3) h += x < 1 ? -0.06 * (1 - x * x) : 0.025 * Math.sin((x - 1) / 0.3 * Math.PI); }
    p.setXYZ(i, v.x * radius * h, v.y * radius * h * 0.82, v.z * radius * h);
  }
  geo.computeVertexNormals();
  return geo;
}

// ---------- apply per element ----------
const bodyOf = (root, test) => { let best = null, br = 0; root.traverse((o) => { const rr = o.geometry?.parameters?.radius; if (o.isMesh && o.material && !Array.isArray(o.material) && test(o) && rr > br) { best = o; br = rr; } }); return best; };
const isToonSphere = (o) => o.material.isMeshToonMaterial && o.geometry.type === "SphereGeometry";
const isStar = (o) => o.material.isMeshBasicMaterial && o.material.side !== THREE.BackSide && o.geometry.type === "SphereGeometry";

export function upgradeCelestial(root, id) {
  const ticks = [];
  const repaint = (texFn) => { const b = bodyOf(root, isToonSphere); if (b) { b.material.map = texFn(); b.material.needsUpdate = true; } return b; };
  if (id === "earth" || id === "zoo") repaint(earthTexV2);
  if (id === "jupiter") repaint(jupiterTexV2);
  if (id === "mars") repaint(marsTexV2);
  if (id === "k1") {
    const b = repaint(earthTexV2);
    root.traverse((o) => { if (o.isMesh && o.geometry.type === "TorusGeometry") o.parent.visible = false; }); // old torus ring
    const R = b.geometry.parameters.radius;
    const geo = new THREE.RingGeometry(R * 1.25, R * 1.75, 96, 1), pos = geo.attributes.position, uv = geo.attributes.uv, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); uv.setXY(i, (v.length() - R * 1.25) / (R * 0.5), 0.5); }
    const ring = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ map: ringTex(), transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    const holder = new THREE.Group(); holder.rotation.set(1.1, 0.3, 0); holder.add(ring); // opened up from the torus tilt so the bands read
    for (const rr of [R * 1.25, R * 1.75]) { const pts = []; for (let k = 0; k <= 96; k++) { const a = (k / 96) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, 0)); } holder.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x21004a }))); }
    root.add(holder);
  }
  if (id === "tk7") {
    root.traverse((o) => { if (o.isMesh && o.geometry.type === "IcosahedronGeometry") { const r = o.geometry.parameters.radius; o.geometry = lumpy(r, 77); if (o.material === inkMat || o.material.side === THREE.BackSide) o.scale.setScalar(1.09); } });
  }
  const STAR = { sun: ["warm", 11, false], dsun: ["warm", 12, false], swarm: ["warm", 12, false], dwarf: ["red", 13, true], k2: ["warm", 14, true], tabby: ["warm", 15, true], ringworld: ["warm", 16, true] };
  if (STAR[id]) {
    const s = bodyOf(root, isStar);
    if (s) { const [tint, seed, corona] = STAR[id]; ticks.push(addStarExtras(s.parent === root ? s : s.parent, s.geometry.parameters.radius, tint, seed, { corona })); }
  }
  const base = root.userData.update;
  root.userData.update = (t, cam) => { base?.(t, cam); ticks.forEach((f) => f(t)); };
  return root;
}
export const CELESTIAL_IDS = new Set(["earth", "zoo", "jupiter", "mars", "k1", "tk7", "sun", "dsun", "swarm", "dwarf", "k2", "tabby", "ringworld"]);
