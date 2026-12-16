// 3D elements gallery · prop factories copied from the reels' lib/space.js files.
// The builders below are the reels' own code (same geometry, colours, textures, outlines).
// Only the wiring changed: each element returns a root group plus an update(t, camera) for the idle motion it has in the reel.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const F = "clients/codexmaker/films/";
const P = {
  tpl: ".claude/skills/science-reel/templates/space.js",
  lag2: F + "lagrange-v2-reel/master/lib/space.js",
  dys: F + "dyson-reel/master/lib/space.js",
  kar: F + "kardashev-reel/master/lib/space.js",
  kar2: F + "kardashev-2-reel/master/lib/space.js",
  gf: F + "great-filter-reel/master/lib/space.js",
  ring: F + "ringworld-reel/master/lib/space.js",
  td: F + "time-dilation-reel/master/lib/space.js",
  fer: F + "fermi-reel/master/lib/space.js",
  rom: F + "roman-first-images-reel/master/lib/space.js",
  glb: "clients/codexmaker/models/codexmaker_chibi_v17.glb",
};

// ---------- helpers (identical in every space.js) ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const backOut = (k) => { const c1 = 2.0, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

// toon ramp: 3 flat steps (cel-shaded sticker medium)
const ramp = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 200, 200, 200, 255, 255, 255, 255, 255]), 3, 1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...extra });
const basic = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, ...extra });
const INK = 0x21004a;
const inkMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
const inkFlat = new THREE.MeshBasicMaterial({ color: INK });
function outlined(geo, mat, k = 1.07) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, mat);
  const o = new THREE.Mesh(geo, inkMat);
  o.scale.setScalar(k);
  g.add(o, m); g.userData.mesh = m;
  return g;
}
function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  return tx;
}
function bar(a, b, r, mat) { // cylinder from a to b
  const d = b.clone().sub(a), len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return m;
}
function makeArrow(color) {
  const g = new THREE.Group();
  const mat = toon(color);
  const shaft = outlined(new THREE.CylinderGeometry(0.07, 0.07, 1, 12), mat, 1.25); shaft.position.y = 0.5; g.add(shaft);
  const head = outlined(new THREE.ConeGeometry(0.2, 0.36, 16), mat, 1.12); g.add(head);
  g.userData = { shaft, head };
  return g;
}
function setArrow(arr, from, dir, len) {
  arr.position.copy(from);
  arr.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize());
  arr.userData.shaft.scale.set(1, len, 1); arr.userData.shaft.position.y = len / 2;
  arr.userData.head.position.y = len + 0.15;
}

// ---------- lagrange-v2: background, twinkles, face decals ----------
const bgTex = canvasTex(540, 960, (g, w, h) => {
  const lg = g.createLinearGradient(0, 0, 0, h);
  lg.addColorStop(0, "#030109"); lg.addColorStop(0.55, "#070312"); lg.addColorStop(1, "#0e0619");
  g.fillStyle = lg; g.fillRect(0, 0, w, h);
  const blob = (x, y, r, col) => { const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, col); rg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = rg; g.fillRect(0, 0, w, h); };
  blob(w * 0.15, h * 0.3, w * 0.7, "rgba(170,90,200,0.07)");
  blob(w * 0.9, h * 0.62, w * 0.6, "rgba(0,160,220,0.05)");
  blob(w * 0.5, h * 0.95, w * 0.8, "rgba(120,70,160,0.05)");
});
const starTex = canvasTex(64, 64, (g) => {
  g.fillStyle = "#fff"; g.beginPath();
  g.moveTo(32, 2); g.quadraticCurveTo(36, 28, 62, 32); g.quadraticCurveTo(36, 36, 32, 62); g.quadraticCurveTo(28, 36, 2, 32); g.quadraticCurveTo(28, 28, 32, 2); g.fill();
});
function faceTexV2(kind, sweat = false) {
  return canvasTex(256, 256, (c) => {
    c.strokeStyle = "#21004a"; c.fillStyle = "#21004a"; c.lineWidth = 11; c.lineCap = "round";
    if (kind === "happy") { for (const x of [86, 170]) { c.beginPath(); c.arc(x, 128, 18, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } }
    else { for (const x of [86, 170]) { c.beginPath(); c.ellipse(x, 122, 15, 20, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + 5, 114, 6, 0, Math.PI * 2); c.fill(); c.fillStyle = "#21004a"; } }
    c.lineWidth = 8; c.beginPath(); c.arc(128, 150, 12, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
    c.fillStyle = "rgba(255,110,150,0.6)"; for (const x of [62, 194]) { c.beginPath(); c.ellipse(x, 158, 18, 10, 0, 0, Math.PI * 2); c.fill(); }
    if (sweat) { c.fillStyle = "#8fdcff"; c.beginPath(); c.moveTo(214, 70); c.quadraticCurveTo(232, 100, 214, 110); c.quadraticCurveTo(196, 100, 214, 70); c.fill(); }
  });
}
function faceSpriteV2(kind, sweat) { return new THREE.Sprite(new THREE.SpriteMaterial({ map: faceTexV2(kind, sweat), transparent: true, depthWrite: false })); }
const _c = new THREE.Vector3(), _d = new THREE.Vector3();
function placeFace(sp, obj, r, cam, size = 1.25) {
  obj.getWorldPosition(_c); _d.copy(cam.position).sub(_c).normalize();
  sp.position.copy(_c).addScaledVector(_d, r * 1.02); sp.scale.setScalar(r * size * obj.scale.x); sp.visible = obj.visible;
}

// ---------- dyson / kardashev / great-filter / roman: sprite textures (identical in all five) ----------
const glowTex = canvasTex(128, 128, (g, w) => {
  const rg = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  rg.addColorStop(0, "rgba(255,255,255,1)"); rg.addColorStop(0.35, "rgba(255,255,255,0.45)"); rg.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = rg; g.fillRect(0, 0, w, w);
});
const sparkTex = canvasTex(128, 128, (g, w) => {
  const star = (r1, r2) => { g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 - Math.PI / 2, r = k % 2 ? r2 : r1; g.lineTo(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r); } g.closePath(); };
  star(60, 14); g.fillStyle = "#21004a"; g.fill();
  star(50, 9); g.fillStyle = "#ffffff"; g.fill();
});
const heartTex = canvasTex(128, 128, (g) => {
  const heart = (s) => { g.save(); g.translate(64, 70); g.scale(s, s); g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-55, -5, -30, -50, 0, -22); g.bezierCurveTo(30, -50, 55, -5, 0, 30); g.restore(); };
  heart(1.1); g.fillStyle = "#21004a"; g.fill();
  heart(0.92); g.fillStyle = "#ff8fb8"; g.fill();
  g.fillStyle = "rgba(255,255,255,0.8)"; g.beginPath(); g.ellipse(46, 50, 8, 5, -0.6, 0, Math.PI * 2); g.fill();
});
const FACE = {};
function faceTex(kind) {
  if (FACE[kind]) return FACE[kind];
  FACE[kind] = canvasTex(256, 256, (c) => {
    c.strokeStyle = "#21004a"; c.fillStyle = "#21004a"; c.lineWidth = 9; c.lineCap = "round";
    const ey = 118, xs = [92, 164];
    if (kind === "smile") { xs.forEach((x) => { c.beginPath(); c.arc(x, ey, 13, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }); c.beginPath(); c.arc(128, 142, 14, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); }
    if (kind === "dot") { xs.forEach((x) => { c.fillStyle = "#21004a"; c.beginPath(); c.ellipse(x, ey, 10, 14, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x - 3, ey - 5, 4, 0, Math.PI * 2); c.fill(); }); c.beginPath(); c.arc(128, 146, 9, 0, Math.PI); c.stroke(); }
    if (kind === "sleepy") { xs.forEach((x) => { c.beginPath(); c.moveTo(x - 14, ey + 2); c.quadraticCurveTo(x, ey + 12, x + 14, ey + 2); c.stroke(); }); c.beginPath(); c.ellipse(128, 150, 7, 9, 0, 0, Math.PI * 2); c.stroke(); }
    c.fillStyle = "rgba(255,110,170,0.65)";
    for (const x of [66, 190]) { c.beginPath(); c.ellipse(x, ey + 30, 16, 9, 0, 0, Math.PI * 2); c.fill(); }
  });
  return FACE[kind];
}
function faceSprite(size) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: faceTex("smile"), transparent: true, depthTest: false }));
  s.scale.set(size, size, 1); s.renderOrder = 5;
  return s;
}
function setFaceSprite(s, kind) { const tx = faceTex(kind); if (s.material.map !== tx) { s.material.map = tx; s.material.needsUpdate = true; } }
function glowSprite(color, size, opacity = 0.8) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.set(size, size, 1);
  return s;
}
function textSprite(text, bg, w = 256, h = 160, font = 76, fg = "#21004a") { // great-filter / roman
  const tx = canvasTex(w, h, (c) => {
    c.fillStyle = "#21004a"; c.beginPath(); c.roundRect(8, 8, w - 16, h - 16, 40); c.fill();
    c.fillStyle = bg; c.beginPath(); c.roundRect(18, 14, w - 36, h - 38, 32); c.fill();
    c.font = `700 ${font}px CXDisplay, sans-serif`; c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, w / 2, h / 2 - 8);
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); sp.renderOrder = 4;
  sp.userData.aspect = h / w;
  return sp;
}
function spiral(seed, n, R, size, cols) { // kardashev-2 / great-filter
  const rnd = mulberry32(seed), pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const cs = cols.map((c) => new THREE.Color(c));
  for (let i = 0; i < n; i++) {
    const arm = i % 2, r = 0.08 + Math.pow(rnd(), 0.8) * R, th = (r / R) * 3.4 + arm * Math.PI + (rnd() - 0.5) * 0.4;
    pos[i * 3] = r * Math.cos(th); pos[i * 3 + 1] = (rnd() - 0.5) * 0.04; pos[i * 3 + 2] = r * Math.sin(th);
    const c = r < R * 0.25 ? cs[2] : cs[arm]; col.set([c.r, c.g, c.b], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ size, vertexColors: true, sizeAttenuation: true, transparent: true, depthWrite: false }));
}
const earthTex512 = () => canvasTex(512, 256, (c, w, h) => {
  const rnd = mulberry32(7);
  c.fillStyle = "#5cc0ee"; c.fillRect(0, 0, w, h);
  c.fillStyle = "#86dd85";
  for (let k = 0; k < 14; k++) { c.beginPath(); c.ellipse(rnd() * w, 50 + rnd() * 150, 20 + rnd() * 45, 14 + rnd() * 28, rnd() * 3, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, 16); c.fillRect(0, h - 16, w, 16);
});

// ================= shared world props (template + lagrange-v2) =================
function makeSun(r) { // template, lagrange-v2, ringworld, fermi
  const g = new THREE.Group();
  const face = canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = "#ffc94d"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#ffd977"; c.fillRect(0, 0, w, 50);
    c.strokeStyle = "#21004a"; c.lineWidth = 7; c.lineCap = "round";
    for (const x of [104, 152]) { c.beginPath(); c.arc(x, 120, 12, Math.PI * 1.1, Math.PI * 1.9, false); c.stroke(); }
    c.beginPath(); c.arc(128, 140, 13, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
    c.fillStyle = "rgba(255,120,150,0.65)";
    for (const x of [86, 170]) { c.beginPath(); c.ellipse(x, 140, 12, 7, 0, 0, Math.PI * 2); c.fill(); }
  });
  const body = new THREE.Group();
  const sph = outlined(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshBasicMaterial({ map: face }), 1.04);
  body.add(sph);
  const rays = new THREE.Group();
  const rayMat = new THREE.MeshBasicMaterial({ color: 0xffa83e });
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const ray = outlined(new THREE.ConeGeometry(r * 0.17, r * 0.42, 3), rayMat, 1.12);
    ray.position.set(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3, -r * 0.2);
    ray.rotation.z = a - Math.PI / 2;
    rays.add(ray);
  }
  body.add(rays);
  g.add(body);
  g.userData = { body, rays };
  return g;
}
const billboardSun = (sun, t, cam, spin = 0.12) => {
  sun.userData.rays.rotation.z = t * spin;
  sun.updateMatrixWorld();
  sun.userData.body.quaternion.copy(sun.parent ? sun.parent.getWorldQuaternion(new THREE.Quaternion()).invert() : new THREE.Quaternion()).multiply(cam.quaternion);
};
function makeEarth(r) {
  return outlined(new THREE.SphereGeometry(r, 48, 32), toon(0xffffff, { map: earthTex512() }), 1.06);
}
function makeJupiter(r) {
  const tx = canvasTex(256, 256, (c, w, h) => {
    const bands = ["#f3d9b8", "#e2a877", "#f6e3c8", "#c98a5b", "#f3d9b8", "#e8b98a", "#f6e3c8", "#c98a5b", "#f3d9b8"];
    bands.forEach((col, k) => { c.fillStyle = col; c.fillRect(0, (k * h) / bands.length, w, h / bands.length + 1); });
    c.fillStyle = "#d9674a"; c.beginPath(); c.ellipse(170, 165, 24, 12, 0, 0, Math.PI * 2); c.fill();
  });
  return outlined(new THREE.SphereGeometry(r, 48, 32), toon(0xffffff, { map: tx }), 1.05);
}
function makeSoho() {
  const g = new THREE.Group();
  const box = outlined(new THREE.BoxGeometry(0.34, 0.34, 0.34), toon(0xf2b84b), 1.1); g.add(box);
  for (const sx of [-1, 1]) { const p = outlined(new THREE.BoxGeometry(0.62, 0.03, 0.3), toon(0x4c6fff), 1.12); p.position.x = 0.5 * sx; g.add(p); }
  const dish = outlined(new THREE.ConeGeometry(0.12, 0.12, 16, 1, true), toon(0xf4f1f6, { side: THREE.DoubleSide }), 1.1); dish.position.y = 0.25; g.add(dish);
  return g;
}
function makeWebb() { // lagrange-v2 (18 segments)
  const g = new THREE.Group();
  for (let k = 0; k < 3; k++) {
    const s = outlined(new THREE.BoxGeometry(1.1 - k * 0.1, 0.025, 0.62 - k * 0.05), toon(k % 2 ? 0xc9c3d6 : 0xf5d0e6), 1.06);
    s.rotation.y = Math.PI / 4; s.position.y = k * 0.07; g.add(s);
  }
  const mirror = new THREE.Group();
  const gold = toon(0xf2c14e);
  const hex = (x, y) => { const h = outlined(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 6), gold, 1.12); h.rotation.x = Math.PI / 2; h.rotation.y = Math.PI / 6; h.position.set(x, y, 0); mirror.add(h); };
  const d = 0.2;
  const dirs = []; for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + Math.PI / 6; dirs.push([Math.cos(a), Math.sin(a)]); }
  dirs.forEach(([x, y]) => hex(x * d, y * d));
  dirs.forEach(([x, y], k) => { const [x2, y2] = dirs[(k + 1) % 6]; hex(x * 2 * d, y * 2 * d); hex((x + x2) * d, (y + y2) * d); });
  mirror.position.set(0, 0.5, 0); mirror.rotation.x = -0.25; mirror.scale.setScalar(0.62); g.add(mirror);
  return g;
}
function makeWebbHD() {
  const g = new THREE.Group();
  const gold = new THREE.MeshToonMaterial({ color: 0xf5c451, gradientMap: ramp, emissive: 0x3a2400 });
  const R = 0.2, d = Math.sqrt(3) * R * 1.03, mirror = new THREE.Group();
  const hex = (x, y) => { const h = outlined(new THREE.CylinderGeometry(R, R, 0.05, 6), gold, 1.07); h.rotation.set(Math.PI / 2, Math.PI / 6, 0); h.position.set(x, y, 0); mirror.add(h); };
  const dirs = []; for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + Math.PI / 6; dirs.push([Math.cos(a), Math.sin(a)]); }
  dirs.forEach(([x, y]) => hex(x * d, y * d));
  dirs.forEach(([x, y], k) => { const [x2, y2] = dirs[(k + 1) % 6]; hex(x * 2 * d, y * 2 * d); hex((x + x2) * d, (y + y2) * d); });
  const back = new THREE.Mesh(new THREE.CylinderGeometry(R * 4.6, R * 4.6, 0.04, 6), toon(0x6b4a18)); back.rotation.x = Math.PI / 2; back.position.z = -0.05; mirror.add(back);
  g.add(mirror);
  const sec = outlined(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 6), gold, 1.15); sec.rotation.x = Math.PI / 2; sec.position.set(0, 0, 1.25); g.add(sec);
  const strutMat = toon(0x2a1a44);
  for (const a of [Math.PI / 2, Math.PI / 2 + 2.094, Math.PI / 2 - 2.094]) g.add(bar(V(Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0.02), V(Math.cos(a) * 0.08, Math.sin(a) * 0.08, 1.22), 0.018, strutMat));
  const shape = new THREE.Shape(); shape.moveTo(-2.1, 0); shape.lineTo(0, 1.15); shape.lineTo(2.1, 0); shape.lineTo(0, -1.15); shape.closePath();
  const sg = new THREE.ShapeGeometry(shape); sg.rotateX(-Math.PI / 2);
  const edges = new THREE.EdgesGeometry(sg);
  [0xff9fc8, 0xc9b0ff, 0xffb6d5, 0xd8c6ff, 0xffd0e4].forEach((c, k) => {
    const m = new THREE.Mesh(sg, toon(c, { side: THREE.DoubleSide })); m.position.y = -1.25 - k * 0.07; g.add(m);
    const l = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: INK })); l.position.y = m.position.y; g.add(l);
  });
  const bus = outlined(new THREE.BoxGeometry(0.55, 0.3, 0.55), toon(0x4b3a78), 1.08); bus.position.y = -1.7; g.add(bus);
  const panel = outlined(new THREE.BoxGeometry(1.1, 0.03, 0.4), toon(0x4c6fff), 1.1); panel.position.set(0, -1.86, -0.6); g.add(panel);
  const tower = bar(V(0, -1.25, -0.1), V(0, -0.85, -0.1), 0.06, toon(0x2a1a44)); g.add(tower);
  return g;
}
function makeRocketV2() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const b = outlined(new THREE.CylinderGeometry(0.2, 0.2, 0.8, 24), toon(0xfff4fa), 1.08); body.add(b);
  const nose = outlined(new THREE.ConeGeometry(0.2, 0.36, 24), toon(0xff8fb8), 1.1); nose.position.y = 0.58; body.add(nose);
  const win = outlined(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 20), toon(0x7ee8ff), 1.2); win.rotation.x = Math.PI / 2; win.position.set(0, 0.12, 0.19); body.add(win);
  for (let k = 0; k < 3; k++) { const f = outlined(new THREE.BoxGeometry(0.04, 0.26, 0.2), toon(0xb79cff), 1.15); const a = (k / 3) * Math.PI * 2; f.position.set(Math.cos(a) * 0.22, -0.32, Math.sin(a) * 0.22); f.rotation.y = -a; body.add(f); }
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.5, 18), new THREE.MeshBasicMaterial({ color: 0xffb347 }));
  flame.rotation.x = Math.PI; flame.position.y = -0.62; body.add(flame);
  const core = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 14), new THREE.MeshBasicMaterial({ color: 0xfff3a0 }));
  core.rotation.x = Math.PI; core.position.y = -0.55; body.add(core);
  body.rotation.z = -Math.PI / 2;
  g.userData = { flame, core };
  return g;
}

// ---------- template Nova (procedural chibi astronaut, replaced by the GLB in newer films) ----------
const NFACES = {};
function novaFace(kind) {
  if (NFACES[kind]) return NFACES[kind];
  NFACES[kind] = canvasTex(512, 256, (c) => {
    c.fillStyle = "#2b0d57"; c.fillRect(0, 0, 512, 256);
    c.save(); c.translate(96, 70); c.rotate(-0.5); c.fillStyle = "rgba(255,255,255,0.55)"; c.fillRect(-30, -7, 60, 12); c.restore();
    const cy = 124, xs = [94, 162];
    const cyan = "#00ddf7";
    const eye = (x) => { c.fillStyle = cyan; c.beginPath(); c.ellipse(x, cy, 15, 23, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x - 5, cy - 9, 5.5, 0, Math.PI * 2); c.fill(); };
    const arc = (x) => { c.strokeStyle = cyan; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); c.moveTo(x - 17, cy + 8); c.quadraticCurveTo(x, cy - 18, x + 17, cy + 8); c.stroke(); };
    const spiralEye = (x) => { c.strokeStyle = cyan; c.lineWidth = 5; c.beginPath(); for (let a = 0; a < Math.PI * 5; a += 0.2) { const r = a * 1.6; const px = x + Math.cos(a) * r, py = cy + Math.sin(a) * r; a === 0 ? c.moveTo(px, py) : c.lineTo(px, py); } c.stroke(); };
    if (kind === "idle") xs.forEach(eye);
    if (kind === "happy") xs.forEach(arc);
    if (kind === "wink") { eye(xs[0]); arc(xs[1]); }
    if (kind === "dizzy") xs.forEach(spiralEye);
    c.fillStyle = "rgba(255,130,180,0.6)";
    for (const x of [62, 194]) { c.beginPath(); c.ellipse(x, cy + 30, 13, 7, 0, 0, Math.PI * 2); c.fill(); }
  });
  return NFACES[kind];
}
function makeNova() {
  const g = new THREE.Group();
  const white = toon(0xf4f1f6), lilac = toon(0xb79cff), cyan = new THREE.MeshBasicMaterial({ color: 0x00ddf7 });
  const helmet = outlined(new THREE.SphereGeometry(0.42, 40, 28), white, 1.06); helmet.position.y = 0.05; g.add(helmet);
  const visorMat = new THREE.MeshBasicMaterial({ map: novaFace("idle") });
  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.34, 40, 28), visorMat);
  visor.scale.set(1, 0.82, 0.62); visor.position.set(0, 0.04, 0.25); g.add(visor);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28), toon(0xd8d2e2)); ant.position.y = 0.58; g.add(ant);
  const tip = outlined(new THREE.SphereGeometry(0.075, 20, 14), cyan, 1.25); tip.position.y = 0.74; g.add(tip);
  const body = outlined(new THREE.CapsuleGeometry(0.24, 0.16, 8, 20), white, 1.07); body.position.y = -0.5; g.add(body);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.035, 8, 28), cyan); belt.rotation.x = Math.PI / 2; belt.position.y = -0.47; g.add(belt);
  const pack = outlined(new THREE.BoxGeometry(0.34, 0.38, 0.2), lilac, 1.08); pack.position.set(0, -0.42, -0.26); g.add(pack);
  const armL = new THREE.Group(), armR = new THREE.Group();
  for (const [arm, sx] of [[armL, -1], [armR, 1]]) {
    const a = outlined(new THREE.CapsuleGeometry(0.075, 0.2, 6, 12), white, 1.12); a.position.y = -0.14; arm.add(a);
    arm.position.set(0.27 * sx, -0.36, 0); arm.rotation.z = 0.7 * sx; g.add(arm);
  }
  for (const sx of [-1, 1]) { const l = outlined(new THREE.CapsuleGeometry(0.085, 0.1, 6, 12), white, 1.12); l.position.set(0.11 * sx, -0.82, 0); g.add(l); }
  g.userData = { visorMat, armL, armR };
  return g;
}

// ---------- the Codexmaker chibi (v17 GLB), loader from dyson-reel / time-dilation-reel ----------
const FACE_KEYS = ["idle", "blink", "happy", "wink_L", "wink_R", "dizzy", "worried"]; // "shock" left out: rejected by the director
const EYEFLAT = { idle: [0, 0], blink: [1, 1], happy: [1, 1], wink_L: [1, 0], wink_R: [0, 1], dizzy: [1, 1], worried: [0.5, 0.5] };
const CH_SCALE = 1.08;
// The artifact host does not serve .glb, so codexmaker_chibi_v17.glb ships as glTF JSON with its buffer in base64.
// Rebuild the exact GLB bytes in memory and parse those (no data: fetch needed).
async function fetchGlb(url) {
  const js = await (await fetch(url)).json();
  const b64 = js.buffers[0].uri.split(",")[1]; delete js.buffers[0].uri;
  const raw = atob(b64), bin = new Uint8Array((raw.length + 3) & ~3);
  for (let i = 0; i < raw.length; i++) bin[i] = raw.charCodeAt(i);
  let jtxt = new TextEncoder().encode(JSON.stringify(js));
  const jlen = (jtxt.length + 3) & ~3, jpad = new Uint8Array(jlen).fill(0x20); jpad.set(jtxt);
  const total = 12 + 8 + jlen + 8 + bin.length, out = new ArrayBuffer(total), dv = new DataView(out), u8 = new Uint8Array(out);
  dv.setUint32(0, 0x46546c67, true); dv.setUint32(4, 2, true); dv.setUint32(8, total, true);
  dv.setUint32(12, jlen, true); dv.setUint32(16, 0x4e4f534a, true); u8.set(jpad, 20);
  dv.setUint32(20 + jlen, bin.length, true); dv.setUint32(24 + jlen, 0x004e4942, true); u8.set(bin, 28 + jlen);
  return out;
}
export async function loadChibi(base = "chibi/") {
  const gl = new GLTFLoader(), tl = new THREE.TextureLoader();
  const [gltf, ...tex] = await Promise.all([fetchGlb(base + "chibi.gltf.json").then((buf) => gl.parseAsync(buf, "")), ...FACE_KEYS.map((k) => tl.loadAsync(`${base}face_${k}.png`))]);
  const model = gltf.scene;
  model.scale.setScalar(CH_SCALE); model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  model.position.y = -box.min.y; const CHH = box.max.y - box.min.y;
  let faceMat = null; const eyeMeshes = [], mouthMeshes = [];
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    if (o.material && o.material.name === "Face") faceMat = o.material;
    const d = o.morphTargetDictionary;
    if (d && "EyeFlat_L" in d) eyeMeshes.push(o);
    if (d && "A" in d) mouthMeshes.push(o);
  });
  const ref = faceMat.map, faces = {};
  FACE_KEYS.forEach((k, j) => {
    const t = tex[j]; t.flipY = ref.flipY; t.colorSpace = ref.colorSpace; t.channel = ref.channel;
    t.wrapS = ref.wrapS; t.wrapT = ref.wrapT; t.anisotropy = 4; t.needsUpdate = true; faces[k] = t;
  });
  faceMat.map = faces.idle;
  const g = new THREE.Group(); g.add(model);
  const mixer = new THREE.AnimationMixer(model), acts = {};
  for (const c of gltf.animations) if (c.name === "Tumble_Recover" || c.name === "Hop_Surprise") c.tracks = c.tracks.filter((tr) => !/Hips\.position$/.test(tr.name) || c.name === "Hop_Surprise");
  for (const c of gltf.animations) { acts[c.name] = mixer.clipAction(c); }
  const setMorph = (meshes, name, v) => { for (const m of meshes) { const k = m.morphTargetDictionary[name]; if (k !== undefined) m.morphTargetInfluences[k] = v; } };
  const setFace = (kind) => {
    const tx = faces[kind]; if (faceMat.map !== tx) { faceMat.map = tx; faceMat.needsUpdate = true; }
    const [l, r] = EYEFLAT[kind]; setMorph(eyeMeshes, "EyeFlat_L", l); setMorph(eyeMeshes, "EyeFlat_R", r);
    setMorph(mouthMeshes, "Smile", kind === "happy" || kind.startsWith("wink") ? 0.8 : 0.25);
  };
  let cur = null;
  const play = (name) => { if (cur) cur.fadeOut(0.25); cur = acts[name]; cur.reset().fadeIn(0.25).play(); };
  play(acts.Idle ? "Idle" : Object.keys(acts)[0]);
  setFace("idle");
  return { root: g, mixer, clips: Object.keys(acts), faces: FACE_KEYS, play, setFace, height: CHH };
}

// ================= dyson-reel =================
const rayTex = canvasTex(512, 512, (g, w) => {
  g.translate(w / 2, w / 2);
  for (let k = 0; k < 18; k++) {
    g.rotate((Math.PI * 2) / 18);
    const len = w * (0.34 + 0.16 * ((k * 7) % 5) / 4);
    const lg = g.createLinearGradient(0, 0, len, 0);
    lg.addColorStop(0, "rgba(255,240,200,0.9)"); lg.addColorStop(1, "rgba(255,240,200,0)");
    g.fillStyle = lg; g.beginPath(); g.moveTo(0, -10); g.lineTo(len, -2); g.lineTo(len, 2); g.lineTo(0, 10); g.closePath(); g.fill();
  }
});
function makeDysonSun() {
  const sun = new THREE.Group();
  const sunBody = outlined(new THREE.SphereGeometry(1.0, 48, 32), basic(0xffc94d), 1.045);
  sun.add(sunBody);
  const sunGlow = glowSprite(0xffb347, 5.2, 0.85); sun.add(sunGlow);
  const sunGlow2 = glowSprite(0xfff1c2, 2.8, 0.9); sun.add(sunGlow2);
  const sunRays = new THREE.Sprite(new THREE.SpriteMaterial({ map: rayTex, color: 0xffe2a0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.7 }));
  sunRays.scale.set(6.5, 6.5, 1); sunRays.renderOrder = -1; sun.add(sunRays);
  const sunFace = faceSprite(1.15); sunFace.position.set(0, 0, 1.05); sun.add(sunFace);
  sun.userData.update = (t) => {
    sunRays.material.rotation = t * 0.12;
    sunRays.material.opacity = 0.55 + 0.15 * Math.sin(t * 3);
    sunGlow.scale.setScalar(5.2 + 0.25 * Math.sin(t * 2.3));
    setFaceSprite(sunFace, (t % 3.4) > 1.6 && (t % 3.4) < 1.74 ? "sleepy" : "smile");
  };
  return sun;
}
function makeBlueprint() {
  const blueprint = new THREE.Group();
  const pts = [];
  const R = 1.75;
  for (let la = -60; la <= 60; la += 30) { const y = Math.sin((la * Math.PI) / 180) * R, r = Math.cos((la * Math.PI) / 180) * R; for (let a = 0; a < 64; a++) { const a0 = (a / 64) * Math.PI * 2, a1 = ((a + 1) / 64) * Math.PI * 2; pts.push(r * Math.cos(a0), y, r * Math.sin(a0), r * Math.cos(a1), y, r * Math.sin(a1)); } }
  for (let lo = 0; lo < 12; lo++) { const th = (lo / 12) * Math.PI; for (let a = 0; a < 48; a++) { const a0 = (a / 48) * Math.PI * 2, a1 = ((a + 1) / 48) * Math.PI * 2; pts.push(R * Math.sin(a0) * Math.cos(th), R * Math.cos(a0), R * Math.sin(a0) * Math.sin(th), R * Math.sin(a1) * Math.cos(th), R * Math.cos(a1), R * Math.sin(a1) * Math.sin(th)); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  blueprint.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x00ddf7, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })));
  return blueprint;
}
const uniqueDirs = (detail) => {
  const p = new THREE.IcosahedronGeometry(1, detail).attributes.position, seen = new Set(), out = [];
  for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)).normalize(); const k = v.toArray().map((x) => x.toFixed(3)).join(); if (!seen.has(k)) { seen.add(k); out.push(v); } }
  return out;
};
function makeShell() { // closed state of the rigid shell (scene 3, before it cracks)
  const SHELL_DIRS = uniqueDirs(2), SN = SHELL_DIRS.length;
  const shellMat = toon(0x8a6ad8);
  const shellTiles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 6), shellMat, SN);
  const shellInk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.225, 0.225, 0.05, 6), basic(INK), SN);
  const mtx = new THREE.Matrix4(), qq = new THREE.Quaternion(), wp = new THREE.Vector3();
  SHELL_DIRS.forEach((d, j) => { wp.copy(d).multiplyScalar(1.22); qq.setFromUnitVectors(UP, d); mtx.compose(wp, qq, V(1, 1, 1)); shellTiles.setMatrixAt(j, mtx); shellInk.setMatrixAt(j, mtx); });
  const shell = new THREE.Group(); shell.add(shellInk, shellTiles);
  return shell;
}
function makeSwarm() {
  const RINGS = [
    [1.55, 0.25, 0.1, 70, 0.55], [1.75, -0.5, 0.35, 80, -0.45], [1.95, 1.0, -0.2, 90, 0.38],
    [2.15, -1.15, -0.6, 100, -0.32], [1.65, 1.45, 0.8, 70, 0.5], [2.3, 0.6, 1.2, 110, 0.28],
  ];
  const SWN = RINGS.reduce((a, r) => a + r[3], 0);
  const swarm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.09, 0.012), toon(0xffd36b, { emissive: 0x000000 }), SWN);
  const swarmInk = new THREE.InstancedMesh(new THREE.BoxGeometry(0.165, 0.115, 0.008), basic(INK), SWN);
  const swarmG = new THREE.Group(); swarmG.add(swarmInk, swarm);
  const swarmData = (() => { const r = mulberry32(51), out = []; RINGS.forEach(([rad, tx, tz, n, sp], ri) => { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tx, 0, tz)); for (let j = 0; j < n; j++) out.push({ rad: rad + (r() - 0.5) * 0.12, q, a0: (j / n) * Math.PI * 2 + r() * 0.05, sp, ri, ph: r(), del: r() }); }); return out; })();
  const mtx = new THREE.Matrix4(), qq = new THREE.Quaternion(), wp = new THREE.Vector3(), O = V(0, 0, 0), S = V(1, 1, 1);
  swarmG.userData.update = (t) => {
    swarmData.forEach((p, j) => {
      const a = p.a0 + t * p.sp;
      wp.set(Math.cos(a) * p.rad, 0, Math.sin(a) * p.rad).applyQuaternion(p.q);
      mtx.lookAt(wp, O, UP); qq.setFromRotationMatrix(mtx);
      mtx.compose(wp, qq, S);
      swarm.setMatrixAt(j, mtx); swarmInk.setMatrixAt(j, mtx);
    });
    swarm.instanceMatrix.needsUpdate = true; swarmInk.instanceMatrix.needsUpdate = true;
  };
  return swarmG;
}
function makeRedDwarf() {
  const dwarf = new THREE.Group();
  dwarf.add(outlined(new THREE.SphereGeometry(0.55, 40, 28), basic(0xff6a4d), 1.06));
  dwarf.add(glowSprite(0xff3d3d, 2.6, 0.8));
  const f = faceSprite(0.65); f.position.set(0, 0, 0.58); dwarf.add(f);
  return dwarf;
}
function makeDustyGalaxy() {
  const dustGal = new THREE.Group();
  const rnd = mulberry32(71), n = 2200, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const cA = new THREE.Color(0xff9a6b), cB = new THREE.Color(0xc0587a), cC = new THREE.Color(0xffe0b0);
  for (let i = 0; i < n; i++) { const arm = i % 2, r = 0.1 + Math.pow(rnd(), 0.8) * 1.6, th = r * 3.0 + arm * Math.PI + (rnd() - 0.5) * 0.5; pos[i * 3] = r * Math.cos(th); pos[i * 3 + 1] = (rnd() - 0.5) * 0.08; pos[i * 3 + 2] = r * Math.sin(th); const c = r < 0.35 ? cC : arm ? cA : cB; col.set([c.r, c.g, c.b], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const pm = new THREE.PointsMaterial({ size: 0.07, vertexColors: true, transparent: true, opacity: 1, depthWrite: false }); // reel fades it in to 1
  const disc = new THREE.Group(); disc.add(new THREE.Points(g, pm)); disc.rotation.set(-1.0, 0, 0.4); dustGal.add(disc);
  dustGal.add(glowSprite(0xff7a5c, 3.4, 0.55));
  dustGal.userData.update = (t) => { disc.rotation.y = t * 0.25; };
  return dustGal;
}

// ================= kardashev-reel =================
function makeTypeIPlanet() {
  const planet = new THREE.Group();
  const body = outlined(new THREE.SphereGeometry(0.72, 48, 32), toon(0xffffff, { map: earthTex512() }), 1.06);
  planet.add(body);
  const ring = outlined(new THREE.TorusGeometry(1.0, 0.05, 8, 64), toon(0xffc94d), 1.25); ring.rotation.set(Math.PI / 2.4, 0.3, 0); planet.add(ring);
  const f = faceSprite(0.9); f.position.set(0, 0, 0.8); planet.add(f);
  planet.userData.update = (t) => { body.rotation.y = t * 0.5; };
  return planet;
}
function makeTypeIIStar() {
  const star2 = new THREE.Group();
  star2.add(outlined(new THREE.SphereGeometry(0.62, 48, 32), basic(0xffc94d), 1.05));
  const shell = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.0, 1)), new THREE.LineBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.85 }));
  star2.add(shell);
  star2.add(glowSprite(0xffc94d, 3.0, 0.75));
  const f = faceSprite(0.8); f.position.set(0, 0, 0.7); star2.add(f);
  star2.userData.update = (t) => { shell.rotation.set(t * 0.17, t * 0.3, 0); setFaceSprite(f, (t % 3) < 0.15 ? "sleepy" : "dot"); };
  return star2;
}
function makeTypeIIIGalaxy() {
  const galaxy = new THREE.Group();
  const rnd = mulberry32(11), n = 1600, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const cA = new THREE.Color(0xff8fb8), cB = new THREE.Color(0x00ddf7), cC = new THREE.Color(0xfff1c2);
  for (let i = 0; i < n; i++) {
    const arm = i % 2, r = 0.08 + Math.pow(rnd(), 0.8) * 1.0;
    const th = r * 3.4 + arm * Math.PI + (rnd() - 0.5) * 0.4;
    pos[i * 3] = r * Math.cos(th); pos[i * 3 + 1] = (rnd() - 0.5) * 0.06; pos[i * 3 + 2] = r * Math.sin(th);
    const c = r < 0.25 ? cC : arm ? cA : cB; col.set([c.r, c.g, c.b], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const disc = new THREE.Group(); disc.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 0.06, vertexColors: true, sizeAttenuation: true })));
  disc.rotation.x = -1.05; galaxy.add(disc);
  galaxy.add(glowSprite(0xfff1c2, 1.4, 0.9));
  galaxy.userData.update = (t) => { disc.rotation.y = t * 0.35; };
  return galaxy;
}
function makeDysonPanels() { // assembled state (scene 6)
  const dyson = new THREE.Group();
  const DY_DIRS = uniqueDirs(1);
  dyson.add(outlined(new THREE.SphereGeometry(0.75, 48, 32), basic(0xffb347), 1.05));
  const f = faceSprite(0.85); f.position.set(0, 0, 0.85); dyson.add(f);
  const tiles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 6), toon(0x7a5cc4), DY_DIRS.length);
  const tilesInk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 6), basic(INK), DY_DIRS.length);
  dyson.add(tilesInk, tiles);
  const ir = glowSprite(0xff3d6e, 4.2, 0); dyson.add(ir);
  const mtx = new THREE.Matrix4(), qq = new THREE.Quaternion(), wp = new THREE.Vector3();
  DY_DIRS.forEach((d, j) => { wp.copy(d).multiplyScalar(1.25); qq.setFromUnitVectors(UP, d); mtx.compose(wp, qq, V(1, 1, 1)); tiles.setMatrixAt(j, mtx); tilesInk.setMatrixAt(j, mtx); });
  dyson.userData.update = (t) => { ir.material.opacity = 0.55 + 0.2 * Math.sin(t * 4); };
  return dyson;
}
function makeTabby() {
  const tabby = new THREE.Group();
  tabby.add(outlined(new THREE.SphereGeometry(1.0, 48, 32), basic(0xffe9a8), 1.04));
  tabby.add(glowSprite(0xffe9a8, 3.6, 0.8));
  const f = faceSprite(1.1); f.position.set(0, 0, 1.05); setFaceSprite(f, "dot"); tabby.add(f);
  return tabby;
}

// ================= kardashev-2-reel: the extended ladder =================
function makeCampfire() {
  const p = new THREE.Group();
  for (const a of [0.6, -0.6]) { const log = outlined(new THREE.CylinderGeometry(0.07, 0.07, 0.75, 10), toon(0x8a5a3c), 1.15); log.rotation.set(0, a, Math.PI / 2); log.position.y = -0.48; p.add(log); }
  const flame = outlined(new THREE.ConeGeometry(0.26, 0.62, 20), toon(0xffa53e), 1.08); flame.position.y = -0.08; p.add(flame);
  const inner = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 16), basic(0xfff1a8)); inner.position.set(0, -0.15, 0.1); p.add(inner);
  p.add(glowSprite(0xff9a3d, 1.6, 0.6));
  const f = faceSprite(0.32); f.position.set(0, -0.12, 0.3); p.add(f);
  p.userData.update = (t) => { flame.scale.set(1 + Math.sin(t * 11) * 0.06, 1 + Math.sin(t * 13) * 0.12, 1); inner.scale.y = 1 + Math.sin(t * 17) * 0.15; };
  return p;
}
function makeUniverseBubble() {
  const p = new THREE.Group();
  const bub = new THREE.Mesh(new THREE.SphereGeometry(0.62, 40, 28), new THREE.MeshToonMaterial({ color: 0xb79cff, gradientMap: ramp, transparent: true, opacity: 0.22, depthWrite: false })); p.add(bub);
  const rim2 = new THREE.Mesh(new THREE.SphereGeometry(0.62, 40, 28), basic(0xb79cff, { side: THREE.BackSide, transparent: true, opacity: 0.35 })); rim2.scale.setScalar(1.04); p.add(rim2);
  const gals = new THREE.Group(); const r = mulberry32(41);
  for (let k = 0; k < 14; k++) { const d = new THREE.Group(); d.add(spiral(100 + k, 120, 0.12, 0.03, [[0xff8fb8, 0x00ddf7, 0xfff1c2], [0xffc94d, 0xb79cff, 0xffffff]][k % 2])); const u = r() * 2 - 1, a = r() * 6.28, rr = 0.2 + r() * 0.3, sq = Math.sqrt(1 - u * u); d.position.set(rr * sq * Math.cos(a), rr * u, rr * sq * Math.sin(a)); d.rotation.set(r() * 3, r() * 3, 0); gals.add(d); }
  p.add(gals);
  p.userData.update = (t) => { gals.rotation.y = t * 0.25; gals.children.forEach((d, j) => (d.rotation.y = t * (0.6 + (j % 3) * 0.3))); };
  return p;
}
function makeBubbleCluster() {
  const p = new THREE.Group();
  const cols = [0x7ee0b0, 0xff8fb8, 0xffc94d, 0x00ddf7, 0xb79cff];
  const bubs = cols.map((c) => { const b = new THREE.Group(); b.add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), new THREE.MeshToonMaterial({ color: c, gradientMap: ramp, transparent: true, opacity: 0.4, depthWrite: false }))); const ink = new THREE.Mesh(new THREE.SphereGeometry(0.235, 24, 16), basic(INK, { side: THREE.BackSide })); b.add(ink); b.add(glowSprite(c, 0.32, 0.9)); p.add(b); return b; });
  p.userData.update = (t) => { bubs.forEach((b, j) => { const a = t * (0.8 + j * 0.15) + j * 1.26; b.position.set(Math.cos(a) * 0.38, Math.sin(a * 1.3) * 0.22, Math.sin(a) * 0.3); b.scale.setScalar(1 + 0.12 * Math.sin(t * 3 + j)); }); };
  return p;
}
function makeSpacetimeSheet() {
  const OMG_N = 26, p = new THREE.Group();
  const geo = new THREE.PlaneGeometry(1.5, 1.5, OMG_N, OMG_N); geo.rotateX(-Math.PI / 2);
  const sheet = new THREE.LineSegments(new THREE.WireframeGeometry(geo), new THREE.LineBasicMaterial({ color: 0x00ddf7, transparent: true, opacity: 0.85 }));
  sheet.position.y = -0.15; p.add(sheet);
  const orb = outlined(new THREE.SphereGeometry(0.14, 24, 16), basic(0xffffff), 1.2); p.add(orb);
  p.add(glowSprite(0x00ddf7, 1.1, 0.7));
  const base = Float32Array.from(sheet.geometry.attributes.position.array);
  p.userData.update = (t) => {
    const pos = sheet.geometry.attributes.position.array, warp = 1;
    for (let v = 0; v < pos.length; v += 3) { const x = base[v], z = base[v + 2], r = Math.hypot(x, z); pos[v + 1] = base[v + 1] - warp * 0.32 * Math.exp(-r * r / 0.12) + 0.03 * Math.sin(r * 18 - t * 6) * warp; }
    sheet.geometry.attributes.position.needsUpdate = true;
    orb.position.y = -0.15 - warp * 0.22;
  };
  return p;
}

// ================= great-filter-reel =================
function makeLadder() {
  const root = new THREE.Group();
  const NAMES = ["1", "2", "3", "4", "5", "6", "7", "TÚ", "9"];
  const COLS = [0xffc94d, 0xff8fb8, 0x7ee0b0, 0xb79cff, 0xff8fb8, 0x7ee0b0, 0xffa07a, 0x00ddf7, 0x7cc8ff];
  const hex = (c) => "#" + c.toString(16).padStart(6, "0");
  const LV = NAMES.map((_, i) => V(-4 + 1.0 * i, -2.4 + 0.6 * i, 0));
  const LS = 1.15;
  const levels = NAMES.map((n, i) => {
    const g = new THREE.Group(); g.position.copy(LV[i]); g.scale.setScalar(LS); root.add(g);
    const ped = outlined(new THREE.CylinderGeometry(0.52, 0.58, 0.18, 40), toon(0x4a2588), 1.05); ped.position.y = -0.62; g.add(ped);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.03, 8, 48), basic(COLS[i])); ring.rotation.x = Math.PI / 2; ring.position.y = -0.52; g.add(ring);
    const prop = new THREE.Group(); g.add(prop);
    const tag = textSprite(n, hex(COLS[i]), n.length > 1 ? 320 : 256, 160, 76); g.add(tag); tag.position.set(0, 0.85, 0.2);
    const w = n.length > 1 ? 0.8 : 0.64; tag.scale.set(w, w * tag.userData.aspect, 1);
    g.userData = { prop };
    return g;
  });
  const face = (p, size, y = 0, z = 0.36) => { const f = faceSprite(size); f.position.set(0, y, z); p.add(f); return f; };
  { const p = levels[0].userData.prop; p.add(outlined(new THREE.SphereGeometry(0.32, 32, 24), basic(0xffc94d), 1.06)); p.add(glowSprite(0xffc94d, 1.5, 0.7)); face(p, 0.42); }
  const helix = new THREE.Group();
  { const p = levels[1].userData.prop; for (let k = 0; k < 12; k++) { const a = k * 0.62, y = -0.36 + k * 0.066; for (const s of [0, Math.PI]) { const b = outlined(new THREE.SphereGeometry(0.055, 12, 8), toon(s ? 0x00ddf7 : 0xff8fb8), 1.25); b.position.set(Math.cos(a + s) * 0.2, y, Math.sin(a + s) * 0.2); helix.add(b); } } p.add(helix); }
  {
    const p = levels[2].userData.prop;
    p.add(outlined(new THREE.SphereGeometry(0.33, 32, 24), toon(0x7ee0b0, { transparent: true, opacity: 0.85 }), 1.06));
    const r = mulberry32(13); for (let k = 0; k < 6; k++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), basic(0x2f8f6a)); d.position.set((r() - 0.5) * 0.4, (r() - 0.5) * 0.4, 0.2 + r() * 0.1); p.add(d); }
    face(p, 0.42, 0.02, 0.36);
  }
  {
    const p = levels[3].userData.prop;
    p.add(new THREE.Mesh(new THREE.SphereGeometry(0.36, 32, 24), new THREE.MeshToonMaterial({ color: 0xb79cff, gradientMap: ramp, transparent: true, opacity: 0.45, depthWrite: false })));
    p.add(new THREE.Mesh(new THREE.SphereGeometry(0.375, 32, 24), basic(INK, { side: THREE.BackSide })));
    const nuc = outlined(new THREE.SphereGeometry(0.14, 24, 16), toon(0x6b3fc4), 1.12); nuc.position.set(-0.06, 0.04, 0); p.add(nuc);
    face(p, 0.4, -0.08, 0.4);
  }
  const pair = [];
  {
    const p = levels[4].userData.prop;
    for (const c of [0xff8fb8, 0x7cc8ff]) { const b = outlined(new THREE.SphereGeometry(0.17, 24, 16), toon(c), 1.1); p.add(b); pair.push(b); }
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false })); h.scale.set(0.26, 0.26, 1); h.position.set(0, 0.32, 0.2); p.add(h);
  }
  const cl = new THREE.Group();
  {
    const p = levels[5].userData.prop;
    const pts = [[0, 0, 0], [0.2, 0.08, 0], [-0.2, 0.06, 0], [0.1, -0.17, 0.05], [-0.11, -0.16, 0.04], [0.04, 0.22, 0.02], [0, 0, 0.18]];
    pts.forEach(([x, y, z], j) => { const b = outlined(new THREE.SphereGeometry(0.13, 20, 14), toon(j % 2 ? 0xffc94d : 0x7ee0b0), 1.1); b.position.set(x, y, z); cl.add(b); });
    p.add(cl); face(p, 0.34, 0.0, 0.34);
  }
  {
    const p = levels[6].userData.prop;
    const brain = outlined(new THREE.TorusKnotGeometry(0.2, 0.1, 80, 10, 2, 3), toon(0xffa0c0), 1.08); brain.scale.set(1.1, 0.85, 1); p.add(brain);
    const stone = outlined(new THREE.ConeGeometry(0.08, 0.26, 5), toon(0x9a8fb0), 1.15); stone.position.set(0.36, -0.22, 0.1); stone.rotation.z = -0.6; p.add(stone);
    face(p, 0.36, 0, 0.36);
  }
  {
    const p = levels[7].userData.prop;
    const tx = canvasTex(512, 256, (c, w, h) => { const r = mulberry32(7); c.fillStyle = "#5cc0ee"; c.fillRect(0, 0, w, h); c.fillStyle = "#86dd85"; for (let k = 0; k < 14; k++) { c.beginPath(); c.ellipse(r() * w, 50 + r() * 150, 20 + r() * 45, 14 + r() * 28, r() * 3, 0, Math.PI * 2); c.fill(); } });
    p.add(outlined(new THREE.SphereGeometry(0.36, 40, 28), toon(0xffffff, { map: tx }), 1.06));
    face(p, 0.46, 0, 0.4);
  }
  const disc = new THREE.Group();
  { const p = levels[8].userData.prop; disc.add(spiral(11, 1200, 0.55, 0.045, [0xff8fb8, 0x00ddf7, 0xfff1c2])); disc.rotation.x = -1.05; p.add(disc); p.add(glowSprite(0xfff1c2, 0.8, 0.9)); }
  root.userData.update = (t) => {
    helix.rotation.y = t * 1.2;
    pair.forEach((b, j) => { const a = t * 2 + j * Math.PI; b.position.set(Math.cos(a) * 0.2, Math.sin(t * 3 + j) * 0.04, Math.sin(a) * 0.12); });
    cl.rotation.y = t * 0.5;
    disc.rotation.y = t * 0.5;
  };
  return root;
}
function makeFilterWall() {
  const root = new THREE.Group(), wall = new THREE.Group(); root.add(wall);
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.3, 1.5), new THREE.MeshBasicMaterial({ color: 0xff4d6d, transparent: true, opacity: 0.38, depthWrite: false }));
  wall.add(box);
  wall.add(new THREE.LineSegments(new THREE.EdgesGeometry(box.geometry), new THREE.LineBasicMaterial({ color: 0xffd0da })));
  const grid = [];
  for (let k = -5; k <= 5; k++) { grid.push(0.09, k * 0.21, -0.75, 0.09, k * 0.21, 0.75); }
  for (let k = -3; k <= 3; k++) { grid.push(0.09, -1.15, k * 0.21, 0.09, 1.15, k * 0.21); }
  const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(grid, 3));
  wall.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })));
  wall.add(glowSprite(0xff4d6d, 3.2, 0.45));
  wall.rotation.y = -0.5;
  const tag = textSprite("FILTRO", "#ff6b81", 420, 160, 72, "#ffffff"); tag.scale.set(1.2, 1.2 * tag.userData.aspect, 1); tag.position.set(0, 1.55, 0); root.add(tag);
  return root;
}
function makeMars() {
  const mars = new THREE.Group();
  const marsBody = outlined(new THREE.SphereGeometry(0.9, 48, 32), toon(0xffffff, {
    map: canvasTex(512, 256, (c, w, h) => {
      const r = mulberry32(21); c.fillStyle = "#e0704a"; c.fillRect(0, 0, w, h);
      c.fillStyle = "#c2553a"; for (let k = 0; k < 16; k++) { c.beginPath(); c.ellipse(r() * w, 40 + r() * 180, 20 + r() * 50, 8 + r() * 22, r() * 3, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = "#f29a6b"; for (let k = 0; k < 10; k++) { c.beginPath(); c.arc(r() * w, 30 + r() * 200, 4 + r() * 10, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = "#fff4ec"; c.fillRect(0, 0, w, 16);
    }),
  }), 1.04);
  mars.add(marsBody);
  mars.add(glowSprite(0xff8a5c, 3.2, 0.25));
  const fossilTex = canvasTex(256, 256, (c) => {
    c.lineCap = "round";
    const sp = (lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let a = 0; a < Math.PI * 6; a += 0.05) { const r = 8 + a * 5.6; c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } c.stroke(); };
    c.fillStyle = "#21004a"; c.beginPath(); c.arc(128, 128, 118, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#f3e2c0"; c.beginPath(); c.arc(128, 128, 108, 0, Math.PI * 2); c.fill();
    sp(9, "#21004a");
    c.strokeStyle = "#21004a"; c.lineWidth = 5; for (let a = 0.6; a < Math.PI * 6; a += 0.55) { const r = 8 + a * 5.6; c.beginPath(); c.moveTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); c.lineTo(128 + Math.cos(a) * (r + 22), 128 + Math.sin(a) * (r + 22)); c.stroke(); }
  });
  const fossil = new THREE.Sprite(new THREE.SpriteMaterial({ map: fossilTex, transparent: true, depthWrite: false })); fossil.renderOrder = 5;
  const fossilGlow = glowSprite(0xffe08a, 1.0, 0.8);
  fossil.position.set(-0.3, -0.22, 0.95); fossilGlow.position.copy(fossil.position).add(V(0, 0, -0.05));
  mars.add(fossilGlow, fossil);
  const microbeTex = canvasTex(256, 256, (c) => {
    c.strokeStyle = "#21004a"; c.lineWidth = 10; c.lineCap = "round";
    for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.3; c.beginPath(); c.moveTo(128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70); c.quadraticCurveTo(128 + Math.cos(a + 0.3) * 100, 128 + Math.sin(a + 0.3) * 100, 128 + Math.cos(a) * 118, 128 + Math.sin(a) * 118); c.stroke(); }
    c.fillStyle = "#21004a"; c.beginPath(); c.ellipse(128, 128, 84, 74, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#86e06a"; c.beginPath(); c.ellipse(128, 128, 74, 64, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#21004a"; for (const x of [104, 152]) { c.beginPath(); c.ellipse(x, 120, 9, 13, 0, 0, Math.PI * 2); c.fill(); }
    c.strokeStyle = "#21004a"; c.lineWidth = 7; c.beginPath(); c.arc(128, 142, 14, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  });
  const microbe = new THREE.Sprite(new THREE.SpriteMaterial({ map: microbeTex, transparent: true, depthWrite: false })); microbe.renderOrder = 5;
  microbe.position.set(0.42, 0.28, 0.95); mars.add(microbe);
  [[-0.45, 0.62], [0.05, 0.86], [0.5, 0.58], [0.68, 0.1]].forEach(([x, y], j) => {
    const r = outlined(new THREE.DodecahedronGeometry(0.11 + (j % 2) * 0.04, 0), toon(0x9a8fb0), 1.12);
    const n = V(x, y, Math.sqrt(Math.max(0, 0.81 - x * x - y * y))).normalize();
    r.position.copy(n.multiplyScalar(0.95)); r.rotation.set(j, j * 2, 0); mars.add(r);
  });
  return mars;
}

// ================= ringworld-reel =================
const landTex = (rep) => {
  const tx = canvasTex(2048, 256, (c, w, h) => {
    const rnd = mulberry32(17);
    c.fillStyle = "#86d8ad"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#5cc0ee";
    for (let k = 0; k < 26; k++) { c.beginPath(); c.ellipse(rnd() * w, 40 + rnd() * 176, 30 + rnd() * 70, 14 + rnd() * 30, rnd() * 3, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "#a8e8c4";
    for (let k = 0; k < 40; k++) { c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 20 + rnd() * 40, 6 + rnd() * 10, 0, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "#ffffff";
    for (let k = 0; k < 60; k++) { c.beginPath(); c.arc(rnd() * w, rnd() * h, 3 + rnd() * 4, 0, Math.PI * 2); c.fill(); }
  });
  tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(rep, 1);
  return tx;
};
function makeBand(R, Wd, rep, segs = 192) {
  const g = new THREE.Group();
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(R, R, Wd, segs, 1, true), toon(0xffffff, { map: landTex(rep), side: THREE.BackSide }));
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.08 * (R / 8), R + 0.08 * (R / 8), Wd, segs, 1, true), toon(0xb3a6dc));
  g.add(inner, outer);
  for (const sy of [-1, 1]) {
    const rimR = 0.07 * (R / 8);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R + rimR * 0.6, rimR * 1.4, 8, segs), inkFlat); rim.rotation.x = Math.PI / 2; rim.position.y = (sy * Wd) / 2; g.add(rim);
  }
  g.rotation.z = Math.PI / 2;
  const spin = new THREE.Group(); spin.add(g);
  return spin;
}
function makeRingworld() {
  const root = new THREE.Group();
  const R = 8, WD = 2.4;
  const star = makeSun(1.5); root.add(star);
  const band = makeBand(R, WD, 6); root.add(band);
  const squares = new THREE.Group(); root.add(squares);
  const SQR = 4.4;
  const wire = new THREE.Mesh(new THREE.TorusGeometry(SQR, 0.025, 6, 128), new THREE.MeshBasicMaterial({ color: 0xc9c3d6 })); wire.rotation.y = Math.PI / 2; squares.add(wire);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const p = outlined(new THREE.BoxGeometry(1.5, 0.06, 1.2), toon(0x3a2d7a), 1.08);
    p.position.set(0, Math.cos(a) * SQR, Math.sin(a) * SQR); p.rotation.x = -a; squares.add(p);
  }
  root.userData.update = (t, cam) => { billboardSun(star, t, cam); band.rotation.x = t * 0.15; squares.rotation.x = t * 0.08; };
  return root;
}

// ================= time-dilation-reel =================
const clockFace = canvasTex(256, 256, (c) => {
  c.fillStyle = "#fffaf2"; c.beginPath(); c.arc(128, 128, 128, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#21004a";
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2, r = k % 3 ? 7 : 11; c.beginPath(); c.arc(128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104, r, 0, Math.PI * 2); c.fill(); }
  c.strokeStyle = "#21004a"; c.lineWidth = 9; c.lineCap = "round";
  for (const x of [92, 164]) { c.beginPath(); c.arc(x, 176, 13, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
  c.beginPath(); c.arc(128, 188, 9, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
  c.fillStyle = "rgba(255,120,160,0.7)";
  for (const x of [66, 190]) { c.beginPath(); c.ellipse(x, 192, 15, 9, 0, 0, Math.PI * 2); c.fill(); }
});
function makeClock(col, r = 0.5, atom = false) {
  const g = new THREE.Group(), mat = toon(col);
  const rim = outlined(new THREE.CylinderGeometry(r, r, r * 0.34, 40), mat, 1.08); rim.rotation.x = Math.PI / 2; g.add(rim);
  const face = new THREE.Mesh(new THREE.CircleGeometry(r * 0.84, 40), new THREE.MeshBasicMaterial({ map: clockFace }));
  face.position.z = r * 0.175; g.add(face);
  for (const sx of [-1, 1]) { const b = outlined(new THREE.SphereGeometry(r * 0.22, 16, 12), mat, 1.12); b.position.set(sx * r * 0.62, r * 0.86, 0); g.add(b); }
  const handGeo = (len, wd) => { const geo = new THREE.BoxGeometry(wd, len, r * 0.04); geo.translate(0, len * 0.42, 0); return geo; };
  const hour = new THREE.Mesh(handGeo(r * 0.46, r * 0.1), inkFlat), minute = new THREE.Mesh(handGeo(r * 0.72, r * 0.065), new THREE.MeshBasicMaterial({ color: 0xff5f9e }));
  hour.position.z = r * 0.2; minute.position.z = r * 0.22; g.add(hour, minute);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(r * 0.08, 12, 8), inkFlat); cap.position.z = r * 0.24; g.add(cap);
  let orbits = null;
  if (atom) {
    orbits = new THREE.Group(); orbits.position.y = r * 1.45;
    orbits.add(new THREE.Mesh(new THREE.SphereGeometry(r * 0.2, 16, 12), new THREE.MeshBasicMaterial({ color: 0x00ddf7 })));
    for (const rx of [0.6, -0.6]) { const tor = new THREE.Mesh(new THREE.TorusGeometry(r * 0.42, r * 0.035, 8, 40), new THREE.MeshBasicMaterial({ color: 0x9ff3ff })); tor.rotation.set(Math.PI / 2 + rx, rx, 0); orbits.add(tor); }
    g.add(orbits);
  }
  g.userData = { hour, minute, orbits };
  return g;
}
function tickPhase(t, rate) { const n = t * 2 * rate, i = Math.floor(n), f = n - i; return i + backOut(clamp(f * 5)); }
function poseClock(clk, t, rate) { // billboard step dropped: the gallery lets you orbit round it
  const ph = tickPhase(t, rate);
  clk.userData.minute.rotation.z = -ph * (Math.PI * 2 / 12);
  clk.userData.hour.rotation.z = -ph * (Math.PI * 2 / 144);
  if (clk.userData.orbits) clk.userData.orbits.rotation.y = t * 2.2;
}
function makeClocks() {
  const root = new THREE.Group();
  const a = makeClock(0xff8fb8, 0.5), b = makeClock(0x00ddf7, 0.5, true);
  a.position.x = -0.65; b.position.x = 0.65; root.add(a, b);
  root.userData.update = (t) => { poseClock(a, t, 1); poseClock(b, t, 0.5); };
  return root;
}
function makeSat() {
  const g = new THREE.Group();
  g.add(outlined(new THREE.BoxGeometry(0.5, 0.5, 0.5), toon(0xf2b84b), 1.1));
  for (const sx of [-1, 1]) { const p = outlined(new THREE.BoxGeometry(1.0, 0.04, 0.42), toon(0x4c6fff), 1.12); p.position.x = 0.8 * sx; g.add(p); }
  const ant = outlined(new THREE.ConeGeometry(0.14, 0.22, 16), toon(0xf4f1f6), 1.1); ant.position.y = -0.36; ant.rotation.x = Math.PI; g.add(ant);
  return g;
}
function makeStairsPlanet() {
  const root = new THREE.Group();
  const PR = 14;
  const groundTex = canvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = "#7fcfae"; c.fillRect(0, 0, w, h);
    const rnd = mulberry32(3);
    for (let k = 0; k < 260; k++) { c.fillStyle = ["#72c7a2", "#8fd9b8", "#86d0b0", "#9adfc0"][k % 4]; c.beginPath(); c.arc(rnd() * w, rnd() * h, 3 + rnd() * 6, 0, Math.PI * 2); c.fill(); }
  });
  const ground = new THREE.Mesh(new THREE.SphereGeometry(PR, 160, 80), toon(0xffffff, { map: groundTex }));
  ground.position.y = -PR; root.add(ground);
  const RISE = 0.165, TREAD = 0.45, ST0 = 0.62;
  const stepCols = [0xffc94d, 0xff8fb8, 0xb79cff];
  for (let k = 0; k < 3; k++) {
    const hgt = RISE * (k + 1), s = outlined(new THREE.BoxGeometry(TREAD, hgt + 0.4, 1.3), toon(stepCols[k]), 1.04);
    s.position.set(ST0 + TREAD * (k + 0.5), (hgt - 0.4) / 2, -0.15); root.add(s);
  }
  const pole = outlined(new THREE.CylinderGeometry(0.05, 0.05, 1.7, 10), toon(0xf4f1f6), 1.2); pole.position.set(-1.0, 0.85, -0.3); root.add(pole);
  return root;
}

// ================= fermi-reel =================
function makeUfo(col) {
  const g = new THREE.Group();
  const disc = outlined(new THREE.SphereGeometry(0.5, 24, 10), toon(col), 1.08); disc.scale.set(1, 0.28, 1); g.add(disc);
  const dome = outlined(new THREE.SphereGeometry(0.24, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(0xbff6ff), 1.1); dome.position.y = 0.08; g.add(dome);
  for (const sx of [-0.08, 0.08]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), inkFlat); e.position.set(sx, 0.2, 0.2); g.add(e); }
  return g;
}
function makeUfos() {
  const root = new THREE.Group();
  [0xb79cff, 0x7ee0b0, 0xff8fb8].forEach((c, k) => { const u = makeUfo(c); u.position.set((k - 1) * 1.25, (k % 2) * 0.3, 0); root.add(u); });
  return root;
}
function makeDish() {
  const dish = new THREE.Group();
  const bowl = outlined(new THREE.SphereGeometry(0.55, 32, 12, 0, Math.PI * 2, 0, Math.PI * 0.32), toon(0xf4f1f6, { side: THREE.DoubleSide }), 1.04);
  bowl.rotation.x = Math.PI; bowl.position.y = 1.05; dish.add(bowl);
  const feed = outlined(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 8), toon(0xb3a6dc), 1.3); feed.position.y = 0.72; dish.add(feed);
  const tip = outlined(new THREE.SphereGeometry(0.06, 10, 8), toon(0xff8fb8), 1.2); tip.position.y = 0.45; dish.add(tip);
  const leg = outlined(new THREE.CylinderGeometry(0.07, 0.12, 0.55, 10), toon(0xb3a6dc), 1.15); leg.position.y = 0.27; dish.add(leg);
  return dish;
}
function makeFermiRocket() {
  const rocket = new THREE.Group();
  // classic cartoon rocket: bulged body, pointed nose, 4 swept fins flaring past the body, nozzle, 2-tone flame
  const lathe = (pts) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 28);
  const body = outlined(lathe([[0.15, -0.36], [0.22, -0.2], [0.25, 0.02], [0.23, 0.22], [0.19, 0.36]]), toon(0xf4f1f6), 1.06); rocket.add(body);
  const nose = outlined(lathe([[0.19, 0.36], [0.16, 0.5], [0.09, 0.64], [0.0, 0.76]]), toon(0xff5f9e), 1.06); rocket.add(nose);
  const band = outlined(new THREE.CylinderGeometry(0.235, 0.24, 0.06, 28), toon(0xff5f9e), 1.04); band.position.y = -0.12; rocket.add(band);
  const rim = outlined(new THREE.TorusGeometry(0.085, 0.022, 8, 20), toon(0xb3a6dc), 1.1); rim.position.set(0, 0.13, 0.235); rocket.add(rim);
  const win = new THREE.Mesh(new THREE.CircleGeometry(0.085, 20), toon(0x7cc8ff)); win.position.set(0, 0.13, 0.236); rocket.add(win);
  const finShape = new THREE.Shape(); finShape.moveTo(0, 0.1); finShape.lineTo(0.24, -0.16); finShape.lineTo(0.26, -0.34); finShape.lineTo(0.02, -0.2); finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.04, bevelEnabled: false }); finGeo.translate(-0.12, 0.12, -0.02);
  for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + (k / 4) * Math.PI * 2; const f = outlined(finGeo, toon(0xff5f9e), 1.08); const piv = new THREE.Group(); f.position.set(0.12 + 0.17, -0.22, 0); piv.add(f); piv.rotation.y = a; rocket.add(piv); }
  const nozzle = outlined(new THREE.CylinderGeometry(0.1, 0.14, 0.1, 20), toon(0x5a4e7c), 1.08); nozzle.position.y = -0.41; rocket.add(nozzle);
  const flame = new THREE.Group(); flame.position.y = -0.46;
  const fo = outlined(new THREE.ConeGeometry(0.13, 0.42, 14), toon(0xff9a3d), 1.06); fo.rotation.x = Math.PI; fo.position.y = -0.21; flame.add(fo);
  const fi = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.28, 12), toon(0xffe27a)); fi.rotation.x = Math.PI; fi.position.set(0, -0.15, 0.02); flame.add(fi);
  rocket.add(flame);
  return rocket;
}
function makeFermiGalaxy() {
  const galG = new THREE.Group();
  const GR = 8;
  const PAL = [[1, 0.56, 0.72], [0.72, 0.61, 1], [1, 0.79, 0.3], [0.49, 0.78, 1], [1, 1, 1], [1, 1, 1]];
  const NS = 7000, sPos = new Float32Array(NS * 3), sCol = new Float32Array(NS * 3);
  const r1 = mulberry32(77);
  const gaussG = () => { let s = 0; for (let k = 0; k < 4; k++) s += r1(); return (s - 2) / 0.58; };
  for (let k = 0; k < NS; k++) {
    let x, y, z;
    if (k < 1300) { const r = Math.abs(gaussG()) * 0.9, a = r1() * Math.PI * 2; x = Math.cos(a) * r; z = Math.sin(a) * r; y = gaussG() * 0.25; }
    else {
      const arm = k % 2, r = 0.8 + (GR - 0.8) * Math.pow(r1(), 0.85);
      const th = arm * Math.PI + Math.log(r) * 2.3 + gaussG() * 0.28;
      x = Math.cos(th) * r + gaussG() * 0.2; z = Math.sin(th) * r + gaussG() * 0.2; y = gaussG() * 0.12 * (1.2 - r / GR);
    }
    sPos.set([x, y, z], k * 3);
    const c = PAL[Math.floor(r1() * PAL.length)]; sCol.set(c, k * 3);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
  starGeo.setAttribute("color", new THREE.BufferAttribute(sCol, 3));
  galG.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 3.2, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.95 })));
  const gTex = canvasTex(256, 256, (c, w, h) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "rgba(255,230,180,0.9)"); g.addColorStop(0.35, "rgba(255,150,200,0.35)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: gTex, transparent: true, depthWrite: false, opacity: 0.85 })); glow.scale.set(6, 6, 1); galG.add(glow);
  const HOME = V(5.2, 0, 2.4);
  const homeStar = makeSun(0.22); homeStar.position.copy(HOME); galG.add(homeStar);
  const PLAN = [[0x5cc0ee, 0.45, 1.6], [0xff8fb8, 0.7, 1.1], [0xffc94d, 0.95, 0.75]].map(([c, r, w]) => { const m = outlined(new THREE.SphereGeometry(0.06, 16, 10), toon(c), 1.15); galG.add(m); return { m, r, w }; });
  galG.userData.update = (t, cam) => {
    billboardSun(homeStar, t, cam, 0.3);
    PLAN.forEach(({ m, r, w }, j) => { const a = t * w + j * 2.1; m.position.set(HOME.x + Math.cos(a) * r * 0.55, 0.0, HOME.z + Math.sin(a) * r * 0.55); });
  };
  return galG;
}
function makeZoo() {
  const root = new THREE.Group();
  const earthTex = canvasTex(1024, 512, (c, w, h) => {
    const rnd = mulberry32(7);
    c.fillStyle = "#5cc0ee"; c.fillRect(0, 0, w, h); c.fillStyle = "#86dd85";
    for (let k = 0; k < 22; k++) { c.beginPath(); c.ellipse(rnd() * w, 90 + rnd() * 330, 40 + rnd() * 80, 26 + rnd() * 50, rnd() * 3, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, 34); c.fillRect(0, h - 34, w, 34);
  });
  root.add(outlined(new THREE.SphereGeometry(3, 64, 40), toon(0xffffff, { map: earthTex }), 1.03));
  const cage = new THREE.Group();
  const barMat = toon(0xffc94d);
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; const b = outlined(new THREE.CylinderGeometry(0.05, 0.05, 7.4, 8), barMat, 1.3); b.position.set(Math.cos(a) * 3.7, 0, Math.sin(a) * 3.7); cage.add(b); }
  for (const y of [-3.7, 3.7]) { const r = outlined(new THREE.TorusGeometry(3.7, 0.08, 8, 64), barMat, 1.2); r.rotation.x = Math.PI / 2; r.position.y = y; cage.add(r); }
  const knob = outlined(new THREE.SphereGeometry(0.3, 16, 10), barMat, 1.1); knob.position.y = 4.4; cage.add(knob);
  root.add(cage);
  return root;
}

// ================= roman-first-images-reel =================
function makeRomanScope() {
  const scope = new THREE.Group();
  const scopeIn = new THREE.Group(); scope.add(scopeIn); scopeIn.rotation.x = 0.32;
  const body = outlined(new THREE.CylinderGeometry(0.9, 0.9, 2.5, 48), toon(0xeeeaf6), 1.04); body.position.y = 0.55; scopeIn.add(body);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.8, 48), basic(0x150a2a)); hole.rotation.x = -Math.PI / 2; hole.position.y = 1.81; scopeIn.add(hole);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.07, 10, 48), basic(0x00ddf7)); lip.rotation.x = Math.PI / 2; lip.position.y = 1.8; scopeIn.add(lip);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.93, 0.07, 10, 48), toon(0xffc94d)); band.rotation.x = Math.PI / 2; band.position.y = -0.2; scopeIn.add(band);
  const panelTex = canvasTex(512, 128, (c, w, h) => { c.fillStyle = "#2c3a9a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#7cc8ff"; c.lineWidth = 3; for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } });
  const panel = outlined(new THREE.CylinderGeometry(1.45, 1.45, 1.1, 48, 1, true, -Math.PI * 0.55, Math.PI * 1.1), toon(0xffffff, { map: panelTex, side: THREE.DoubleSide }), 1.02);
  panel.position.y = -1.0; scopeIn.add(panel);
  const base = outlined(new THREE.CylinderGeometry(1.1, 1.15, 0.55, 6), toon(0xffc94d), 1.05); base.position.y = -1.3; scopeIn.add(base);
  const ant = outlined(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 8), toon(0xb79cff), 1.3); ant.position.set(0.7, -1.8, 0.3); ant.rotation.z = 0.5; scopeIn.add(ant);
  const scopeFace = faceSprite(1.0); scopeFace.position.set(0, 0.55, 0.95); scopeIn.add(scopeFace);
  const scopeTag = textSprite("ROMAN", "#00ddf7", 420, 160, 72); scopeTag.position.set(0, -2.35, 0.6); scopeTag.scale.set(1.5, 1.5 * scopeTag.userData.aspect, 1); scope.add(scopeTag);
  const lensGlow = glowSprite(0x9fe9ff, 2.4, 0.5); lensGlow.position.set(0, 2.05, -0.55); scope.add(lensGlow);
  scope.userData.update = (t) => { scope.position.y = Math.sin(t * 1.3) * 0.08; lensGlow.material.opacity = 0.4 + 0.2 * Math.sin(t * 3); };
  return scope;
}

// ================= the catalogue =================
// cam: [x, y, z] camera position, target: orbit centre. group: section on the page.
const up = (root, fn) => { root.userData.update = fn; return root; };
export const ELEMENTS = [
  // ---- shared world ----
  { id: "sky", group: "world", name: "Sky: starfield and twinkles", src: P.lag2, fn: "addBase()", note: "1,400 stars, 46 four-point twinkles, near-black gradient. The template still ships the older plum gradient.",
    cam: [0, 0, 0.01], target: [0, 0, 0], sky: true,
    make() {
      const g = new THREE.Group(), rnd = mulberry32(11);
      const n = 1400, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = 160, s = Math.sqrt(1 - u * u); pos[i * 3] = r * s * Math.cos(a); pos[i * 3 + 1] = r * u; pos[i * 3 + 2] = r * s * Math.sin(a); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xfff3fb, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0.85 })));
      const tw = [];
      for (let i = 0; i < 46; i++) {
        const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = 150, s2 = Math.sqrt(1 - u * u);
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, color: [0xffffff, 0xffd0e4, 0xbfefff, 0xfff0b0][i % 4], transparent: true, depthWrite: false }));
        sp.position.set(r * s2 * Math.cos(a), r * u, r * s2 * Math.sin(a));
        const base = 1.6 + rnd() * 2.2; sp.scale.setScalar(base); g.add(sp);
        tw.push({ sp, base, ph: rnd() * 6.28, f: 1.5 + rnd() * 2 });
      }
      g.userData.background = bgTex;
      return up(g, (t) => { for (const s of tw) s.sp.scale.setScalar(s.base * (0.55 + 0.45 * Math.sin(t * s.f + s.ph))); });
    } },
  { id: "sun", group: "world", name: "Sun: face and flat rays", src: P.tpl, fn: "makeSun(1.7)", also: "lagrange, lagrange-v2, ringworld, fermi", note: "The face is a billboard: it always turns to camera.",
    cam: [0, 0.8, 7], target: [0, 0, 0], make() { const s = makeSun(1.7); const g = new THREE.Group(); g.add(s); return up(g, (t, cam) => billboardSun(s, t, cam)); } },
  { id: "earth", group: "world", name: "Earth with face decal", src: P.lag2, fn: "makeEarth(0.95) + faceSprite(\"dot\")",
    cam: [0, 0.6, 3.6], target: [0, 0, 0], make() { const g = new THREE.Group(), e = makeEarth(0.95), f = faceSpriteV2("dot"); g.add(e, f); return up(g, (t, cam) => { e.rotation.y = t * 0.5; placeFace(f, e, 0.95, cam, 1.15); }); } },
  { id: "jupiter", group: "world", name: "Jupiter with face decal", src: P.lag2, fn: "makeJupiter(1.35) + faceSprite(\"happy\")",
    cam: [0, 0.8, 5], target: [0, 0, 0], make() { const g = new THREE.Group(), j = makeJupiter(1.35), f = faceSpriteV2("happy"); g.add(j, f); return up(g, (t, cam) => { j.rotation.y = t * 0.6; placeFace(f, j, 1.35, cam, 1.1); }); } },
  { id: "soho", group: "world", name: "SOHO probe", src: P.tpl, fn: "makeSoho()", also: "lagrange, lagrange-v2",
    cam: [0.6, 0.6, 2.0], target: [0, 0.05, 0], make: makeSoho },
  { id: "webb", group: "world", name: "James Webb (small)", src: P.lag2, fn: "makeWebb()", note: "18 mirror segments; the template version has 7.",
    cam: [1.2, 1.0, 2.2], target: [0, 0.3, 0], make: makeWebb },
  { id: "webbhd", group: "world", name: "James Webb (detailed)", src: P.lag2, fn: "makeWebbHD()", note: "Peeks over the hook photo; 18 segments, struts, 5-layer sunshield.",
    cam: [2.6, 1.2, 5.2], target: [0, -0.5, 0.3], make: makeWebbHD },
  { id: "rocket2", group: "world", name: "Surf rocket", src: P.lag2, fn: "makeRocket()", note: "Lies on its side: the chibi surfs it into the valley.",
    cam: [0, 0.8, 2.6], target: [0, 0, 0], make: makeRocketV2 },
  { id: "lmark", group: "world", name: "L-point rings and tug arrows", src: P.lag2, fn: "rings[L1–L5], makeArrow()", also: "template",
    cam: [0, 1.8, 5.4], target: [0, -0.3, 0],
    make() {
      const g = new THREE.Group(); const LCOL = [0xffc94d, 0xff8fb8, 0xb79cff, 0x7ee0b0, 0x7cc8ff]; const rings = [];
      LCOL.forEach((c, k) => { const r = outlined(new THREE.TorusGeometry(0.34, 0.07, 10, 36), toon(c), 1.12); r.rotation.x = Math.PI / 2; r.position.set((k - 2) * 0.95, 0.4, 0); g.add(r); rings.push(r); });
      const aS = makeArrow(0xffa83e), aE = makeArrow(0x5cc0ee); g.add(aS, aE);
      return up(g, (t) => { rings.forEach((r) => (r.rotation.z = t * 0.8)); setArrow(aS, V(-0.45, -0.8, 0), V(-1, 0, 0), 1.3 + Math.sin(t * 5) * 0.35); setArrow(aE, V(0.45, -0.8, 0), V(1, 0, 0), 0.75 + Math.cos(t * 5) * 0.25); });
    } },
  { id: "tk7", group: "world", name: "Trojan asteroid 2010 TK7", src: P.lag2, fn: "tk7 + faceSprite(\"dot\", sweat)",
    cam: [0, 0.3, 1.3], target: [0, 0, 0], make() { const g = new THREE.Group(), a = outlined(new THREE.IcosahedronGeometry(0.26, 1), toon(0xc7a58f), 1.12), f = faceSpriteV2("dot", true); g.add(a, f); return up(g, (t, cam) => { a.rotation.set(t * 0.7, t * 0.5, 0); placeFace(f, a, 0.26, cam, 1.5); }); } },
  { id: "trojans", group: "world", name: "Jupiter's Trojan swarm", src: P.lag2, fn: "jup world: sun2, jupiter, 150 instanced asteroids", note: "Shown in the settled L4/L5 state.",
    cam: [40, 16, 0.01], target: [3.2, -0.6, 0],
    make() {
      const jsys = new THREE.Group(), R = 8;
      const sun2 = makeSun(1.7); jsys.add(sun2);
      const jupiter = makeJupiter(1.35); jupiter.position.set(R, 0, 0); jsys.add(jupiter);
      const jupFace = faceSpriteV2("happy"); jsys.add(jupFace);
      { const n = 120, dot = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc9a0 }), n); const m = new THREE.Matrix4(); for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; m.makeTranslation(Math.cos(a) * R, 0, Math.sin(a) * R); dot.setMatrixAt(k, m); } jsys.add(dot); }
      const NA = 150, rndA = mulberry32(99);
      const gauss = () => { let s = 0; for (let k = 0; k < 4; k++) s += rndA(); return (s - 2) / 0.58; };
      const AST = [];
      for (let k = 0; k < NA; k++) { const c = k % 2 ? Math.PI / 3 : -Math.PI / 3; AST.push({ a0: rndA() * Math.PI * 2, r0: R + (rndA() - 0.5) * 3, y0: (rndA() - 0.5) * 1.6, a1: c + gauss() * 0.14, r1: R + gauss() * 0.45, y1: gauss() * 0.22, s: 0.07 + rndA() * 0.09, d: rndA() * 0.3, spin: rndA() * 6 }); }
      const astGeo = new THREE.IcosahedronGeometry(1, 0);
      const astMesh = new THREE.InstancedMesh(astGeo, toon(0xa68a7a), NA), astInk = new THREE.InstancedMesh(astGeo, inkMat, NA);
      jsys.add(astInk, astMesh);
      const mtx = new THREE.Matrix4(), mtx2 = new THREE.Matrix4(), qq = new THREE.Quaternion(), e = new THREE.Euler(), pos = new THREE.Vector3();
      return up(jsys, (t, cam) => {
        billboardSun(sun2, t, cam); jupiter.rotation.y = t * 0.6; placeFace(jupFace, jupiter, 1.35, cam, 1.1);
        AST.forEach((a, j) => { e.set(t * 0.4 + a.spin, t * 0.3 + a.spin, 0); qq.setFromEuler(e); pos.set(Math.cos(a.a1) * a.r1, a.y1, Math.sin(a.a1) * a.r1); mtx.compose(pos, qq, V(a.s, a.s, a.s)); astMesh.setMatrixAt(j, mtx); mtx2.compose(pos, qq, V(a.s * 1.28, a.s * 1.28, a.s * 1.28)); astInk.setMatrixAt(j, mtx2); });
        astMesh.instanceMatrix.needsUpdate = true; astInk.instanceMatrix.needsUpdate = true;
      });
    } },
  { id: "hill", group: "world", name: "Stability hill / valley", src: P.lag2, fn: "surf + setSurface(s)", note: "Cycles hill ↔ valley; in the reel it flips once.",
    cam: [0, 3.6, 8.5], target: [0, 0.3, 0],
    make() {
      const g = new THREE.Group(), HS = 9;
      const surfGeo = new THREE.RingGeometry(0.001, HS * 0.5, 120, 60); surfGeo.rotateX(-Math.PI / 2);
      const surfBase = surfGeo.attributes.position.array.slice();
      g.add(new THREE.Mesh(surfGeo, toon(0xc9b6ff, { side: THREE.DoubleSide })), new THREE.Mesh(surfGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.28 })));
      const HA = 2.0, HW = 2.6, hgt = (x, z, s) => s * HA * Math.exp(-(x * x + z * z) / HW);
      return up(g, (t) => { const s = Math.cos(t * 0.5), p = surfGeo.attributes.position.array; for (let k = 0; k < p.length; k += 3) p[k + 1] = hgt(surfBase[k], surfBase[k + 2], s); surfGeo.attributes.position.needsUpdate = true; surfGeo.computeVertexNormals(); });
    } },
  // ---- mascots ----
  { id: "chibi", group: "mascot", name: "Codexmaker chibi v17", src: P.glb, fn: "loadChibi() from dyson / time-dilation", note: "Rigged GLB with Mixamo clips. Face textures from assets/chibi. The shock face is left out.",
    cam: [0, 1.0, 3.4], target: [0, 0.62, 0], chibi: true },
  { id: "nova", group: "mascot", name: "Nova (procedural, legacy)", src: P.tpl, fn: "makeNova()", note: "Still in the template; newer reels swap it for the GLB.",
    cam: [0, 0.2, 3.0], target: [0, -0.2, 0],
    controls: [{ label: "Face", options: ["idle", "happy", "wink", "dizzy"], set: (root, v) => { const m = root.userData.visorMat; m.map = novaFace(v); m.needsUpdate = true; } }],
    make() { const n = makeNova(); return up(n, (t) => { n.position.y = Math.sin(t * 2.4) * 0.08; }); } },
  // ---- dyson ----
  { id: "dsun", group: "dyson", name: "Glowing Sun", src: P.dys, fn: "sun: body, 2 glows, ray sprite, face sprite", also: "the Sun of the Dyson reel (no flat rays)",
    cam: [0, 0.4, 7.5], target: [0, 0, 0], make() { const s = makeDysonSun(); return up(s, s.userData.update); } },
  { id: "blueprint", group: "dyson", name: "Blueprint sphere", src: P.dys, fn: "blueprint (line sphere)", note: "Shown fully drawn; in the reel it draws itself.",
    cam: [0, 1.2, 5.2], target: [0, 0, 0], make: makeBlueprint },
  { id: "shell", group: "dyson", name: "Rigid Dyson shell", src: P.dys, fn: "shellTiles (instanced hex tiles)", note: "Closed state, before it cracks and shatters.",
    cam: [0, 1.0, 4.6], target: [0, 0, 0], make: makeShell },
  { id: "swarm", group: "dyson", name: "Dyson swarm around the Sun", src: P.dys, fn: "swarm (520 instanced panels) + sun",
    cam: [0, 1.6, 7.6], target: [0, 0, 0], make() { const g = new THREE.Group(), s = makeDysonSun(), w = makeSwarm(); g.add(s, w); return up(g, (t) => { s.userData.update(t); w.userData.update(t); }); } },
  { id: "dwarf", group: "dyson", name: "Red dwarf", src: P.dys, fn: "dwarf", cam: [0, 0.2, 3.2], target: [0, 0, 0], make: makeRedDwarf },
  { id: "dustgal", group: "dyson", name: "Dusty galaxy", src: P.dys, fn: "dustGal", note: "Label sprite left out.",
    cam: [0, 2.4, 10], target: [0, 0, 0], make() { const g = makeDustyGalaxy(); return up(g, g.userData.update); } },
  // ---- kardashev ----
  { id: "k1", group: "kardashev", name: "Type I: ringed planet", src: P.kar, fn: "planet", also: "kardashev-2 (smaller)", cam: [0, 0.5, 4.2], target: [0, 0, 0], make() { const g = makeTypeIPlanet(); return up(g, g.userData.update); } },
  { id: "k2", group: "kardashev", name: "Type II: star in a wire shell", src: P.kar, fn: "star2", also: "kardashev-2 (smaller)", cam: [0, 0.4, 4.2], target: [0, 0, 0], make() { const g = makeTypeIIStar(); return up(g, g.userData.update); } },
  { id: "k3", group: "kardashev", name: "Type III: spiral galaxy", src: P.kar, fn: "galaxy", cam: [0, 1.0, 5], target: [0, 0, 0], make() { const g = makeTypeIIIGalaxy(); return up(g, g.userData.update); } },
  { id: "kdyson", group: "kardashev", name: "Dyson hex panels", src: P.kar, fn: "dyson (instanced hex tiles)", note: "Assembled state with the infrared halo.", cam: [0, 0.8, 5.6], target: [0, 0, 0], make() { const g = makeDysonPanels(); return up(g, g.userData.update); } },
  { id: "tabby", group: "kardashev", name: "Tabby's star", src: P.kar, fn: "tabby", cam: [0, 0.2, 5], target: [0, 0, 0], make: makeTabby },
  { id: "campfire", group: "kardashev", name: "Type 0: campfire", src: P.kar2, fn: "levels[0] prop", cam: [0, 0.2, 2.2], target: [0, -0.2, 0], make() { const g = makeCampfire(); return up(g, g.userData.update); } },
  { id: "ububble", group: "kardashev", name: "Type IV: universe bubble", src: P.kar2, fn: "levels[4] prop", cam: [0, 0.3, 2.4], target: [0, 0, 0], make() { const g = makeUniverseBubble(); return up(g, g.userData.update); } },
  { id: "ucluster", group: "kardashev", name: "Type V: bubble universes", src: P.kar2, fn: "levels[5] prop", cam: [0, 0.3, 2.2], target: [0, 0, 0], make() { const g = makeBubbleCluster(); return up(g, g.userData.update); } },
  { id: "sheet", group: "kardashev", name: "Type Ω: space-time sheet", src: P.kar2, fn: "levels[6] prop", cam: [0, 1.0, 2.0], target: [0, -0.2, 0], make() { const g = makeSpacetimeSheet(); return up(g, g.userData.update); } },
  // ---- great filter ----
  { id: "ladder", group: "filter", name: "Hanson's nine steps", src: P.gf, fn: "levels[0–8]: pedestals, tags, props", note: "Tags use the CXDisplay font in the reel; here they fall back to a system sans.",
    cam: [0, 1.2, 11.5], target: [0, 0, 0], make() { const g = makeLadder(); return up(g, g.userData.update); } },
  { id: "wall", group: "filter", name: "The filter wall", src: P.gf, fn: "wall + wallTag", cam: [1.5, 0.6, 4.6], target: [0, 0.2, 0], make: makeFilterWall },
  { id: "mars", group: "filter", name: "Mars with fossil and microbe", src: P.gf, fn: "mars", cam: [0, 0.3, 3.8], target: [0, 0, 0], make: makeMars },
  // ---- ringworld ----
  { id: "ringworld", group: "ringworld", name: "Ringworld, star and shadow squares", src: P.ring, fn: "makeBand(8, 2.4, 6) + makeSun(1.5) + squares", note: "Earth row, arcs and thrusters left out (they appear on cue).",
    cam: [17, 3.5, 30], target: [0, 0.6, 0], make() { const g = makeRingworld(); return g; } },
  // ---- time dilation ----
  { id: "clocks", group: "time", name: "Kawaii clock and atomic clock", src: P.td, fn: "makeClock(), makeClock(…, atom)", note: "Ticks at 1× and 0.5×. Billboarding dropped so you can orbit.",
    cam: [0, 0.3, 2.8], target: [0, 0.15, 0], make() { const g = makeClocks(); return up(g, g.userData.update); } },
  { id: "gps", group: "time", name: "GPS satellite", src: P.td, fn: "makeSat()", cam: [0.8, 0.8, 3.2], target: [0, 0, 0], make: makeSat },
  { id: "stairs", group: "time", name: "Tiny planet with stairs", src: P.td, fn: "lab world: ground + stairs + pole", cam: [1.45, 1.05, 4.9], target: [0.6, 0.4, 0], make: makeStairsPlanet },
  // ---- fermi ----
  { id: "fgal", group: "fermi", name: "Milky Way (7,000 stars)", src: P.fer, fn: "gal world: stars, core glow, home star, planets", cam: [0, 15, 22], target: [0, -0.5, 0], make() { const g = makeFermiGalaxy(); return up(g, g.userData.update); } },
  { id: "ufo", group: "fermi", name: "UFO visitors", src: P.fer, fn: "makeUfo() ×3", cam: [0, 1.0, 3.4], target: [0, 0.1, 0], make: makeUfos },
  { id: "dish", group: "fermi", name: "Radio dish", src: P.fer, fn: "dish", cam: [0.8, 1.2, 2.6], target: [0, 0.6, 0], make: makeDish },
  { id: "frocket", group: "fermi", name: "Rocket", src: P.fer, fn: "rocket", cam: [0.4, 0.4, 2.4], target: [0, 0, 0], make: makeFermiRocket },
  { id: "zoo", group: "fermi", name: "Zoo cage around Earth", src: P.fer, fn: "earth + cage", cam: [0.6, 3.9, 15], target: [0, 0.4, 0], make: makeZoo },
  // ---- roman ----
  { id: "roman", group: "roman", name: "Roman telescope", src: P.rom, fn: "scope", note: "Tag uses CXDisplay in the reel; system sans here.", cam: [2.2, 0.8, 7.2], target: [0, 0, 0], make() { const g = makeRomanScope(); return up(g, g.userData.update); } },
];

export const GROUPS = {
  world: "Shared space world",
  mascot: "Mascots",
  dyson: "Dyson sphere reel",
  kardashev: "Kardashev reels (I and II)",
  filter: "Great Filter reel",
  ringworld: "Ringworld reel",
  time: "Time dilation reel",
  fermi: "Fermi paradox reel",
  roman: "Roman first images reel",
};
