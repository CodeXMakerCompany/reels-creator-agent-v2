// Machines v2 (director, 2026-12-11): the reels' spacecraft rebuilt with real hardware parts in the same cel + ink medium.
// Same footprint, origin, palette and userData as v1, so a reel can swap the builder. Seeded, no runtime randomness.
import * as THREE from "three";
import { mulberry32 } from "./fx.js";

// ---------- medium (identical to the reels) ----------
const ramp = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 200, 200, 200, 255, 255, 255, 255, 255]), 3, 1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
const INK = 0x21004a;
const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...extra });
const glow = (color) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.6) }); // lights: bloom picks them up
const inkMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
const inkFlat = new THREE.MeshBasicMaterial({ color: INK });
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function ol(geo, mat, k = 1.07) { const g = new THREE.Group(), o = new THREE.Mesh(geo, inkMat); o.scale.setScalar(k); g.add(o, new THREE.Mesh(geo, mat)); return g; }
function bar(a, b, r, mat, ink = true) {
  const d = b.clone().sub(a), len = d.length(), geo = new THREE.CylinderGeometry(r, r, len, 8);
  const g = ink ? ol(geo, mat, 1.35) : new THREE.Mesh(geo, mat);
  g.position.copy(a).add(b).multiplyScalar(0.5); g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return g;
}
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

// ---------- parts ----------
// crumpled MLI foil: a subdivided box pushed along its normals by seeded noise (hand-made, never perfectly flat)
function foilBox(w, h, d, color = 0xf2b84b, seed = 1, amp = 0.012) {
  const geo = new THREE.BoxGeometry(w, h, d, 6, 6, 6), p = geo.attributes.position, n = geo.attributes.normal, r = mulberry32(seed), cache = new Map();
  for (let i = 0; i < p.count; i++) {
    const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    if (!cache.has(key)) cache.set(key, (r() - 0.5) * 2 * amp);
    const k = cache.get(key), edge = [p.getX(i) / (w / 2), p.getY(i) / (h / 2), p.getZ(i) / (d / 2)].filter((v) => Math.abs(v) > 0.999).length;
    if (edge < 2) p.setXYZ(i, p.getX(i) + n.getX(i) * k, p.getY(i) + n.getY(i) * k, p.getZ(i) + n.getZ(i) * k); // edges stay straight
  }
  geo.computeVertexNormals();
  return ol(geo, toon(color, { emissive: 0x2a1600 }), 1.06);
}
// solar wing: framed panel with a hand-drawn cell texture (cells vary in tone)
const cellTex = (cols, rows, base = "#2c3a9a", line = "#8fd3ff", seed = 5) => canvasTex(cols * 32, rows * 32, (c, w, h) => {
  const r = mulberry32(seed);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const v = 0.85 + r() * 0.25; c.fillStyle = base; c.globalAlpha = 1; c.fillRect(x * 32, y * 32, 32, 32); c.fillStyle = `rgba(255,255,255,${(v - 0.85) * 0.5})`; c.fillRect(x * 32, y * 32, 32, 32); }
  c.strokeStyle = line; c.lineWidth = 2.5;
  for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x + (r() - 0.5), 0); c.lineTo(x + (r() - 0.5), h); c.stroke(); }
  for (let y = 0; y <= h; y += 32) { c.beginPath(); c.moveTo(0, y + (r() - 0.5)); c.lineTo(w, y + (r() - 0.5)); c.stroke(); }
  c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(4, 4, w * 0.3, 3); // one glint
});
function solarWing(len, wid, panels = 2, color = 0x4c6fff, seed = 5) {
  const g = new THREE.Group(), frame = toon(0xd9d4ea), gap = 0.03, pl = (len - gap * (panels - 1)) / panels;
  const tex = cellTex(6, 3, "#" + new THREE.Color(color).multiplyScalar(0.6).getHexString(), "#8fd3ff", seed);
  for (let k = 0; k < panels; k++) {
    const x = pl / 2 + k * (pl + gap);
    const cell = new THREE.Mesh(new THREE.BoxGeometry(pl, 0.02, wid), [frame, frame, toon(0xffffff, { map: tex }), toon(0x1c2050), frame, frame]);
    cell.position.x = x; g.add(cell);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(pl, 0.02, wid), inkMat); rim.scale.set(1.04, 1.6, 1.06); rim.position.x = x; g.add(rim);
  }
  g.add(bar(V(-0.12, 0, 0), V(0.02, 0, 0), 0.018, frame)); // yoke
  return g;
}
// parabolic dish (lathe), opening along +y; ribs drawn as ink lines
function dishMesh(radius, depth, color = 0xf4f1f6, ribs = 12) {
  const pts = []; for (let i = 0; i <= 16; i++) { const r = (i / 16) * radius; pts.push(new THREE.Vector2(r, (r * r) / (radius * radius) * depth)); }
  const geo = new THREE.LatheGeometry(pts, 40), g = ol(geo, toon(color, { side: THREE.DoubleSide }), 1.04);
  const rp = []; for (let k = 0; k < ribs; k++) { const a = (k / ribs) * Math.PI * 2; for (let i = 0; i < 16; i++) { const r0 = ((i + 0.5) / 16) * radius * 0.98, r1 = ((i + 1.5) / 16) * radius * 0.98; if (i === 15) break; rp.push(Math.cos(a) * r0, (r0 * r0) / (radius * radius) * depth + 0.004, Math.sin(a) * r0, Math.cos(a) * r1, (r1 * r1) / (radius * radius) * depth + 0.004, Math.sin(a) * r1); } }
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(rp, 3));
  g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.45 })));
  return g;
}
const nozzle = (r, len, color = 0x4a3a6e) => { const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector2(r * (0.45 + 0.55 * u * u), -u * len)); } return ol(new THREE.LatheGeometry(pts, 24), toon(color, { side: THREE.DoubleSide }), 1.08); };
function finGeo(h, w, t) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, h); s.quadraticCurveTo(w * 0.35, h * 0.55, w, -h * 0.12); s.quadraticCurveTo(w * 0.5, -h * 0.02, 0, 0); const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelThickness: t * 0.3, bevelSize: t * 0.3, bevelSegments: 1, curveSegments: 10 }); g.translate(0, 0, -t / 2); return g; }
function porthole(r, color = 0x7ee8ff) {
  const g = new THREE.Group();
  const rim = ol(new THREE.TorusGeometry(r, r * 0.22, 8, 24), toon(0xd9d4ea), 1.12); g.add(rim);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(r, 24), toon(color)); g.add(glass);
  const glare = new THREE.Mesh(new THREE.CircleGeometry(r * 0.28, 12), new THREE.MeshBasicMaterial({ color: 0xffffff })); glare.position.set(-r * 0.35, r * 0.35, 0.002); g.add(glare);
  return g;
}
const ringBand = (r, h, color) => ol(new THREE.CylinderGeometry(r, r, h, 32, 1, true), toon(color, { side: THREE.DoubleSide }), 1.05);

// ---------- SOHO (ESA/NASA): payload module on a service module, two wings, high-gain dish ----------
export function makeSohoV2() {
  const g = new THREE.Group();
  const svc = foilBox(0.36, 0.2, 0.36, 0xf2b84b, 11); svc.position.y = -0.08; g.add(svc);
  const pay = ol(new THREE.BoxGeometry(0.3, 0.22, 0.3), toon(0xeeeaf6), 1.07); pay.position.y = 0.13; g.add(pay);
  for (const [x, z, r] of [[0.07, 0.16, 0.035], [-0.06, 0.16, 0.028], [0.0, 0.16, 0.022]]) { const ap = ol(new THREE.CylinderGeometry(r, r, 0.06, 14), toon(0x4b3a78), 1.15); ap.rotation.x = Math.PI / 2; ap.position.set(x, 0.15 + (x === 0 ? 0.06 : 0), z); g.add(ap); }
  for (const sx of [-1, 1]) { const w = solarWing(0.62, 0.28, 2, 0x4c6fff, 7 + sx); w.position.set(0.2 * sx, -0.08, 0); w.scale.x = sx; g.add(w); }
  const arm = bar(V(0, -0.18, -0.12), V(0, -0.34, -0.3), 0.012, toon(0xd9d4ea)); g.add(arm);
  const hga = dishMesh(0.13, 0.05); hga.position.set(0, -0.36, -0.32); hga.rotation.x = Math.PI * 0.75; g.add(hga);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), glow(0xff8fb8)); lamp.position.set(0.15, 0.25, 0.15); g.add(lamp);
  return g;
}

// ---------- James Webb (small): 18 bevelled segments, secondary on struts, kite sunshield, bus + wing ----------
export function makeWebbV2() {
  const g = new THREE.Group();
  const gold = toon(0xf5c451, { emissive: 0x3a2400 }), goldHi = toon(0xffe08a, { emissive: 0x3a2400 });
  const R = 0.075, d = Math.sqrt(3) * R * 1.04, mirror = new THREE.Group();
  const hex = (x, y) => { const h = ol(new THREE.CylinderGeometry(R, R * 1.04, 0.018, 6), [gold, goldHi, gold], 1.08); h.rotation.set(Math.PI / 2, Math.PI / 6, 0); h.position.set(x, y, 0); mirror.add(h); };
  const dirs = []; for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + Math.PI / 6; dirs.push([Math.cos(a), Math.sin(a)]); }
  dirs.forEach(([x, y]) => hex(x * d, y * d));
  dirs.forEach(([x, y], k) => { const [x2, y2] = dirs[(k + 1) % 6]; hex(x * 2 * d, y * 2 * d); hex((x + x2) * d, (y + y2) * d); });
  const back = new THREE.Mesh(new THREE.CylinderGeometry(R * 5, R * 5, 0.02, 6), toon(0x6b4a18)); back.rotation.x = Math.PI / 2; back.position.z = -0.02; mirror.add(back);
  const sec = ol(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 6), goldHi, 1.2); sec.rotation.x = Math.PI / 2; sec.position.z = 0.42; mirror.add(sec);
  const strut = toon(0x2a1a44);
  for (const a of [Math.PI / 2, Math.PI / 2 + 2.094, Math.PI / 2 - 2.094]) mirror.add(bar(V(Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0.01), V(Math.cos(a) * 0.03, Math.sin(a) * 0.03, 0.41), 0.006, strut, false));
  mirror.position.set(0, 0.5, 0); mirror.rotation.x = -0.25; g.add(mirror);
  const shape = new THREE.Shape(); shape.moveTo(-0.62, 0); shape.lineTo(-0.2, 0.34); shape.lineTo(0.2, 0.34); shape.lineTo(0.62, 0); shape.lineTo(0.2, -0.34); shape.lineTo(-0.2, -0.34); shape.closePath();
  const sg = new THREE.ShapeGeometry(shape); sg.rotateX(-Math.PI / 2); const edges = new THREE.EdgesGeometry(sg);
  [0xf5d0e6, 0xc9c3d6, 0xffd0e4, 0xd8c6ff, 0xffe0ee].forEach((c, k) => {
    const m = new THREE.Mesh(sg, toon(c, { side: THREE.DoubleSide })); m.position.y = 0.0 + k * 0.035; m.scale.setScalar(1 - k * 0.06); g.add(m);
    const l = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: INK })); l.position.y = m.position.y; l.scale.copy(m.scale); g.add(l);
  });
  for (const [x, z] of [[-0.62, 0], [0.62, 0], [0, 0.34], [0, -0.34]]) g.add(bar(V(x * 0.55, -0.02, z * 0.55), V(x, 0.16, z), 0.006, strut, false)); // spreader booms
  g.add(bar(V(0, 0.15, 0), V(0, 0.42, 0), 0.02, strut)); // tower
  const bus = foilBox(0.2, 0.1, 0.2, 0x4b3a78, 21, 0.006); bus.position.y = -0.09; g.add(bus);
  const w = solarWing(0.36, 0.14, 1, 0x4c6fff, 9); w.position.set(0.1, -0.12, -0.14); w.rotation.y = -0.4; g.add(w);
  const hga = dishMesh(0.05, 0.02); hga.position.set(-0.08, -0.17, 0.1); hga.rotation.x = Math.PI; g.add(hga);
  return g;
}

// ---------- GPS satellite (GPS III look): foil bus, long twin wings, nadir antenna array ----------
export function makeGpsV2() {
  const g = new THREE.Group();
  const bus = foilBox(0.46, 0.5, 0.46, 0xf2b84b, 31, 0.014); g.add(bus);
  const top = ol(new THREE.BoxGeometry(0.4, 0.04, 0.4), toon(0xeeeaf6), 1.08); top.position.y = 0.27; g.add(top);
  for (const sx of [-1, 1]) { const w = solarWing(1.1, 0.42, 3, 0x4c6fff, 13 + sx); w.position.set(0.25 * sx, 0, 0); w.scale.x = sx; g.add(w); }
  const plate = ol(new THREE.BoxGeometry(0.38, 0.03, 0.38), toon(0xd9d4ea), 1.08); plate.position.y = -0.27; g.add(plate);
  const helix = toon(0xf4f1f6), helixTop = toon(0xff8fb8);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2, r = k % 2 ? 0.13 : 0.08; const h = ol(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 8), helix, 1.25); h.position.set(Math.cos(a) * r, -0.34, Math.sin(a) * r); g.add(h); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), helixTop); cap.position.set(h.position.x, -0.41, h.position.z); g.add(cap); }
  const ant = ol(new THREE.ConeGeometry(0.06, 0.1, 16), toon(0xf4f1f6), 1.12); ant.position.set(0, -0.36, 0); ant.rotation.x = Math.PI; g.add(ant);
  for (const [x, z] of [[0.21, 0.21], [-0.21, -0.21]]) { const th = nozzle(0.025, 0.05); th.position.set(x, 0.27, z); th.rotation.x = Math.PI; g.add(th); }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), glow(0x7ee0b0)); lamp.position.set(0.18, 0.31, 0.18); g.add(lamp);
  return g;
}

// ---------- kawaii rockets: curved hull (lathe), bands, porthole, curved fins, nozzle bell ----------
function rocketCore({ hull, nose, fin, band, win, flameTone }) {
  // reads as a rocket, not a capsule: pot-bellied hull, pointed ogive nose, 4 big swept fins flaring past the hull
  const body = new THREE.Group();
  const hr = (y) => { const u = (y + 0.42) / 0.84; return 0.25 * (0.84 + 0.16 * Math.sin(Math.PI * (0.15 + 0.85 * u))); };
  const prof = []; for (let i = 0; i <= 20; i++) { const y = -0.42 + (i / 20) * 0.84; prof.push(new THREE.Vector2(hr(y), y)); }
  body.add(ol(new THREE.LatheGeometry(prof, 32), toon(hull), 1.06));
  const R = hr(0.42), n = []; for (let i = 0; i <= 14; i++) { const u = i / 14; n.push(new THREE.Vector2(R * Math.pow(Math.cos(u * Math.PI / 2), 0.85), 0.42 + u * 0.36)); }
  body.add(ol(new THREE.LatheGeometry(n, 32), toon(nose), 1.07));
  for (const y of [0.4, -0.3]) { const b = ringBand(hr(y) + 0.005, 0.05, band); b.position.y = y; body.add(b); }
  const ph = porthole(0.085, win); ph.position.set(0, 0.12, hr(0.12)); body.add(ph);
  for (let k = 0; k < 4; k++) { const f = ol(finGeo(0.34, 0.3, 0.035), toon(fin), 1.1); const a = Math.PI / 4 + (k / 4) * Math.PI * 2; f.position.set(Math.sin(a) * 0.2, -0.44, Math.cos(a) * 0.2); f.rotation.y = a - Math.PI / 2; body.add(f); } // fin's +x points away from the hull; 45° offset so no fin sits dead front
  const nz = nozzle(0.13, 0.14); nz.position.y = -0.42; body.add(nz);
  // rivet line under the top band
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2, rr = hr(0.34) + 0.006; const r = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 4), inkFlat); r.position.set(Math.sin(a) * rr, 0.34, Math.cos(a) * rr); body.add(r); }
  return body;
}
export function makeSurfRocketV2() { // lagrange-v2 "surf rocket": lies on its side; userData.flame / core kept
  const g = new THREE.Group(), body = rocketCore({ hull: 0xfff4fa, nose: 0xff8fb8, fin: 0xb79cff, band: 0xb79cff, win: 0x7ee8ff }); g.add(body);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.38, 18), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb347).multiplyScalar(1.2) })); flame.rotation.x = Math.PI; flame.position.y = -0.74; body.add(flame);
  const core = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff3a0).multiplyScalar(1.6) })); core.rotation.x = Math.PI; core.position.y = -0.7; body.add(core);
  body.rotation.z = -Math.PI / 2;
  g.userData = { flame, core };
  g.userData.update = (t) => { const f = 1 + 0.12 * Math.sin(t * 31) + 0.06 * Math.sin(t * 47); flame.scale.set(1, f, 1); core.scale.set(1, 2 - f, 1); };
  return g;
}
export function makeFermiRocketV2() {
  const g = new THREE.Group(), body = rocketCore({ hull: 0xf4f1f6, nose: 0xff5f9e, fin: 0xff5f9e, band: 0xff5f9e, win: 0x7cc8ff }); g.add(body);
  const flame = ol(new THREE.ConeGeometry(0.11, 0.34, 12), toon(0xffc94d, { emissive: 0x7a3a00 }), 1.1); flame.position.y = -0.74; flame.rotation.x = Math.PI; body.add(flame);
  g.userData.update = (t) => { flame.scale.set(1, 1 + 0.1 * Math.sin(t * 29), 1); };
  return g;
}

// ---------- UFO: lathe saucer (belly, rim, deck), glass dome with eyes, chasing rim lights, tractor emitter ----------
export function makeUfoV2(col) {
  const g = new THREE.Group();
  const prof = [[0, -0.15], [0.16, -0.14], [0.34, -0.08], [0.5, 0], [0.48, 0.03], [0.34, 0.07], [0.22, 0.09], [0, 0.09]].map(([x, y]) => new THREE.Vector2(x, y));
  g.add(ol(new THREE.LatheGeometry(prof, 40), toon(col), 1.06));
  const rim = ol(new THREE.TorusGeometry(0.49, 0.022, 8, 48), toon(new THREE.Color(col).multiplyScalar(0.75)), 1.15); rim.rotation.x = Math.PI / 2; g.add(rim);
  const dome = ol(new THREE.SphereGeometry(0.22, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon(0xbff6ff, { transparent: true, opacity: 0.92 }), 1.06); dome.position.y = 0.09; g.add(dome);
  const glare = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); glare.scale.set(1, 0.5, 0.3); glare.position.set(-0.1, 0.25, 0.12); g.add(glare);
  for (const sx of [-0.07, 0.07]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), inkFlat); e.position.set(sx, 0.19, 0.17); g.add(e); const s = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff })); s.position.set(sx - 0.01, 0.205, 0.2); g.add(s); }
  const lights = [];
  for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; const m = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe08a })); m.position.set(Math.cos(a) * 0.42, 0.045, Math.sin(a) * 0.42); g.add(m); lights.push(m); }
  const emitter = ol(new THREE.CylinderGeometry(0.08, 0.11, 0.05, 20), toon(0x4b3a78), 1.1); emitter.position.y = -0.17; g.add(emitter);
  const beam = new THREE.Mesh(new THREE.CircleGeometry(0.075, 20), glow(0x9fe9ff)); beam.rotation.x = Math.PI / 2; beam.position.y = -0.196; g.add(beam);
  const lit = new THREE.Color(0xffe08a).multiplyScalar(1.8), dim = new THREE.Color(0x8a6a2a);
  g.userData.update = (t) => { const on = Math.floor(t * 8) % 10; lights.forEach((m, k) => m.material.color.copy((k - on + 10) % 10 < 3 ? lit : dim)); };
  return g;
}
export function makeUfosV2() {
  const root = new THREE.Group(), us = [];
  [0xb79cff, 0x7ee0b0, 0xff8fb8].forEach((c, k) => { const u = makeUfoV2(c); u.position.set((k - 1) * 1.25, (k % 2) * 0.3, 0); u.rotation.z = (k - 1) * 0.12; root.add(u); us.push(u); });
  root.userData.update = (t) => us.forEach((u, k) => { u.userData.update(t + k * 0.4); u.position.y = (k % 2) * 0.3 + Math.sin(t * 1.6 + k) * 0.04; });
  return root;
}

// ---------- radio dish: parabolic bowl with ribs, quadrupod + receiver, yoke on a turntable base ----------
export function makeDishV2() {
  const dish = new THREE.Group(), frame = toon(0xb3a6dc), white = 0xf4f1f6;
  const head = new THREE.Group(); head.position.y = 0.78; head.rotation.x = -0.5; dish.add(head);
  const bowl = dishMesh(0.55, 0.2, white, 16); head.add(bowl);
  const back = ol(new THREE.CylinderGeometry(0.12, 0.2, 0.12, 16), frame, 1.08); back.position.y = -0.04; head.add(back);
  const focus = V(0, 0.52, 0);
  for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + Math.PI / 4; head.add(bar(V(Math.cos(a) * 0.5, 0.17, Math.sin(a) * 0.5), focus, 0.008, frame, false)); }
  const rx = ol(new THREE.CylinderGeometry(0.045, 0.035, 0.1, 12), toon(0x4b3a78), 1.15); rx.position.copy(focus); head.add(rx);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), glow(0xff8fb8)); tip.position.set(0, 0.585, 0); head.add(tip);
  for (const sx of [-1, 1]) dish.add(bar(V(0.16 * sx, 0.36, 0), V(0.16 * sx, 0.78, 0), 0.025, frame)); // yoke arms
  const axle = bar(V(-0.19, 0.78, 0), V(0.19, 0.78, 0), 0.03, toon(0x4b3a78)); dish.add(axle);
  const turn = ol(new THREE.CylinderGeometry(0.22, 0.24, 0.08, 24), frame, 1.08); turn.position.y = 0.33; dish.add(turn);
  const ped = ol(new THREE.CylinderGeometry(0.1, 0.16, 0.3, 16), toon(white), 1.08); ped.position.y = 0.15; dish.add(ped);
  const base = ol(new THREE.CylinderGeometry(0.3, 0.34, 0.05, 24), frame, 1.06); base.position.y = 0.0; dish.add(base);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.12), toon(0x4b3a78)); door.position.set(0, 0.13, 0.14); dish.add(door);
  dish.userData.update = (t) => { head.rotation.y = Math.sin(t * 0.3) * 0.35; };
  return dish;
}

// ---------- Roman: add hardware to the reel's own scope (keeps its face, tag and motion) ----------
export function upgradeRoman(scope) {
  const scopeIn = scope.children.find((c) => c.isGroup) || scope;
  for (const y of [1.25, 0.6, -0.05]) { const r = ol(new THREE.TorusGeometry(0.905, 0.022, 8, 48), toon(0xd9d4ea), 1.03); r.rotation.x = Math.PI / 2; r.position.y = y; scopeIn.add(r); }
  // angled sunshade cap: a tilted open cylinder lip behind the aperture
  const shade = ol(new THREE.CylinderGeometry(0.93, 0.93, 0.5, 48, 1, true, Math.PI * 0.6, Math.PI * 0.8), toon(0xeeeaf6, { side: THREE.DoubleSide }), 1.03);
  shade.position.y = 2.05; scopeIn.add(shade);
  const bus = foilBox(1.3, 0.3, 1.3, 0xf2b84b, 41, 0.02); bus.position.y = -1.7; scopeIn.add(bus);
  const strut = toon(0x2a1a44);
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; scopeIn.add(bar(V(Math.cos(a) * 0.95, -0.4, Math.sin(a) * 0.95), V(Math.cos(a) * 1.05, -1.5, Math.sin(a) * 1.05), 0.02, strut, false)); }
  const hga = dishMesh(0.3, 0.1); hga.position.set(-1.2, -1.9, 0.4); hga.rotation.set(Math.PI * 0.6, 0, 0.4); scopeIn.add(hga);
  scopeIn.add(bar(V(-0.6, -1.8, 0.3), V(-1.15, -1.92, 0.38), 0.02, toon(0xd9d4ea)));
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), glow(0xff8fb8)); lamp.position.set(0.7, -1.5, 0.8); scopeIn.add(lamp);
  return scope;
}

// gallery id -> v2 builder
export const MACHINES_V2 = {
  soho: makeSohoV2, webb: makeWebbV2, gps: makeGpsV2, rocket2: makeSurfRocketV2, frocket: makeFermiRocketV2, ufo: makeUfosV2, dish: makeDishV2,
};
