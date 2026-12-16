// space-fx upgrade pass: enhances objects built by the reels' own code, in place.
// Materials are PATCHED, not replaced, so a reel's per-frame writes (color, opacity, emissive) keep working.
// Geometry, colours and ink outlines are kept. Everything is a function of t (seek-safe).
import * as THREE from "three";
import { Stars } from "./pmndrs-vanilla.js";
import { seeded } from "./fx.js";

const NOISE = /* glsl */ `
float h31(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int k = 0; k < 5; k++) { s += a * vnoise(p); p = p * 2.03 + 11.7; a *= 0.5; } return s; }`;

// ---------- 1. star: MeshBasicMaterial -> boiling cel surface. material.color still scales it; the face map still applies ----------
export function patchStar(mat) {
  const uTime = { value: 0 };
  mat.transparent = true; mat.depthWrite = false; // god-ray light source
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uTime;
    sh.vertexShader = "varying vec3 vSP; varying vec3 vRN; varying vec3 vRV;\n" + sh.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\nvSP = position; vRN = normalize(normalMatrix * normal); vRV = -(modelViewMatrix * vec4(position, 1.0)).xyz;");
    sh.fragmentShader = "uniform float uTime; varying vec3 vSP; varying vec3 vRN; varying vec3 vRV;\n" + NOISE + "\n" + sh.fragmentShader.replace("vec4 diffuseColor = vec4( diffuse, opacity );", `
      vec3 sp = normalize(vSP) * 2.4;
      vec3 ww = vec3(fbm(sp + uTime * 0.18), fbm(sp - uTime * 0.13 + 4.1), 0.0);
      float nn = fbm(sp * 1.7 + ww * 1.4 + vec3(0.0, 0.0, uTime * 0.18));
      float rimS = pow(1.0 - clamp(dot(normalize(vRN), normalize(vRV)), 0.0, 1.0), 2.0);
      float vb = floor(clamp(nn * 1.15 - 0.08 + rimS * 0.35, 0.0, 1.0) * 4.0 + 0.5) / 4.0;
      float lum = max(max(diffuse.r, diffuse.g), diffuse.b);
      vec3 sc = diffuse * mix(0.8, 1.12, vb) + vec3(0.6, 0.42, 0.12) * lum * smoothstep(0.85, 1.0, vb);
      sc = max(mix(vec3(dot(sc, vec3(0.2126, 0.7152, 0.0722))), sc, 1.35), 0.0); // keep the yellow saturated under ACES + bloom
      vec4 diffuseColor = vec4(sc, opacity);`);
  };
  mat.customProgramCacheKey = () => "fxStar";
  mat.needsUpdate = true;
  mat.userData.fxTick = (t) => { uTime.value = t; };
  return mat;
}

// ---------- 2. toon: keep the 3 bands, add a cool rim light into totalEmissiveRadiance ----------
export function patchToonRim(mat, rimColor) {
  if (mat.userData.fxRim) return mat;
  const uRim = { value: rimColor };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uRim = uRim;
    sh.fragmentShader = "uniform vec3 uRim;\n" + sh.fragmentShader.replace("#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\n{ float f = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0); totalEmissiveRadiance += uRim * smoothstep(0.6, 0.98, f); }");
  };
  mat.customProgramCacheKey = () => "fxRim";
  mat.userData.fxRim = uRim; mat.needsUpdate = true;
  return mat;
}

// ---------- 3. points: round soft stars with a hot core (PointsMaterial patched; size, colour, opacity untouched) ----------
export function patchRoundPoints(mat) {
  if (mat.userData.fxRound || mat.map) return mat;
  mat.blending = THREE.AdditiveBlending; mat.transparent = true; mat.depthWrite = false;
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("gl_PointSize = size;", "gl_PointSize = size * 2.2;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <alphatest_fragment>",
      "{ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; float core = smoothstep(0.16, 0.0, d); diffuseColor.rgb *= 0.6 + 1.05 * core; diffuseColor.a *= pow(smoothstep(0.5, 0.0, d), 2.0); }\n#include <alphatest_fragment>");
  };
  mat.customProgramCacheKey = () => "fxRound";
  mat.userData.fxRound = true; mat.needsUpdate = true;
  return mat;
}

// ---------- 4. planet: fresnel atmosphere shell ----------
export function atmosphere(radius, color, strength = 1.4) {
  return new THREE.Mesh(new THREE.SphereGeometry(radius * 1.13, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uC: { value: new THREE.Color(color) }, uK: { value: strength } },
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uC; uniform float uK; varying vec3 vN; varying vec3 vV;
      void main(){
        // back faces of the shell: -dot runs from 0 at the shell's edge to ~0.47 at the planet's edge.
        // Brightest against the planet, fading to nothing outward: a halo, never a ring floating off the planet.
        float f = smoothstep(0.0, 0.5, -dot(normalize(vN), normalize(vV)));
        f = f * f * 0.75;
        gl_FragColor = vec4(uC * uK * f, f);
      }`,
  }));
}

// ---------- per-element choices (gallery ids; reels pass their own options) ----------
const STAR_IDS = new Set(["sun", "dsun", "swarm", "dwarf", "k2", "tabby", "ringworld"]);
const PLANET = { earth: 0x6fc8ff, jupiter: 0xffc89a, mars: 0xff8a5a, k1: 0x9fe9ff, zoo: 0x6fc8ff };
const RIM = { mars: 0xffb08a, dwarf: 0xff9a8a };
const NO_RIM = new Set(["hill", "sheet", "ringworld", "wall", "stairs"]); // big surfaces seen edge-on: a rim turns them white
const isWarm = (c) => { const h = {}; c.getHSL(h); return (h.h < 0.17 || h.h > 0.95) && h.s > 0.5 && h.l > 0.45; };

// opts: { id, sky, stars: bool (find warm basic spheres), planet: colour|null, rim: bool, starfield: bool, rimColor }
export function upgrade(root, opts = {}) {
  const id = opts.id;
  const o2 = {
    stars: opts.stars ?? STAR_IDS.has(id), planet: opts.planet ?? PLANET[id] ?? null,
    rim: opts.rim ?? !NO_RIM.has(id), starfield: opts.starfield ?? !opts.sky,
    rimColor: new THREE.Color(opts.rimColor ?? RIM[id] ?? 0x9fe9ff).multiplyScalar(0.72), // rim -35 % (director, 2026-12-11)
  };
  const ticks = [], faces = [], planets = [];
  let sunMesh = opts.sun || null;
  root.traverse((o) => {
    if (o.isSkinnedMesh) return; // the chibi keeps its own materials
    const m = o.material;
    if (!m || Array.isArray(m)) return;
    if (o2.stars && o.isMesh && m.isMeshBasicMaterial && m.side !== THREE.BackSide && o.geometry?.type === "SphereGeometry" && (m.map || isWarm(m.color))) {
      if (!m.userData.fxTick) { patchStar(m); ticks.push(m.userData.fxTick); }
      sunMesh ||= o; return;
    }
    if (o.isMesh && m.isMeshToonMaterial) {
      if (o2.rim) patchToonRim(m, o2.rimColor);
      const r = o.geometry?.parameters?.radius;
      if (o2.planet && o.geometry?.type === "SphereGeometry" && r >= 0.25) planets.push([o, r]);
      return;
    }
    if (o.isPoints && m.isPointsMaterial) { patchRoundPoints(m); return; }
    if ((o.isLine || o.isLineSegments) && m.blending === THREE.AdditiveBlending && !m.userData.fxLine) { m.color.multiplyScalar(1.7); m.userData.fxLine = true; return; }
    if (o.isSprite && m.blending === THREE.AdditiveBlending && !opts.keepGlow) { m.opacity *= o2.stars ? 0.35 : 0.6; return; }
    if (o.isSprite && m.depthTest === false && o.renderOrder === 5 && o.position.length() > 0.01) faces.push([o, o.position.length()]);
  });
  if (planets.length) { const [mesh, r] = planets.sort((a, b) => b[1] - a[1])[0]; mesh.add(atmosphere(r, o2.planet)); }
  let stars = null;
  if (o2.starfield) { stars = seeded(7, () => new Stars({ radius: 70, depth: 40, count: 2200, factor: 2.6, saturation: 0.25, fade: true })); root.add(stars); }

  const base = root.userData.update, tmp = new THREE.Vector3();
  root.userData.update = (t, cam) => {
    base?.(t, cam);
    ticks.forEach((f) => f(t));
    if (stars) stars.material.uniforms.time.value = t;
    if (cam && opts.faceToCamera !== false) for (const [s, len] of faces) { s.parent.worldToLocal(tmp.copy(cam.position)); s.position.copy(tmp.normalize().multiplyScalar(len)); }
  };
  root.userData.sun = sunMesh;
  return root;
}
