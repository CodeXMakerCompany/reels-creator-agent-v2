// space-fx: seek-safe helpers for the approved libraries. Every function here is a pure function of t.
// Import map (index.html): three, postprocessing, @takram/three-geospatial -> lib/fx/*.js (see SKILL.md).
import * as THREE from "three";
import {
  EffectComposer, RenderPass, EffectPass, BloomEffect, GodRaysEffect, NoiseEffect, VignetteEffect,
  ChromaticAberrationEffect, ToneMappingEffect, ToneMappingMode, BlendFunction,
} from "postprocessing";
import CustomShaderMaterial from "./csm.js";
import { MeshLineGeometry, MeshLineMaterial } from "./meshline.js";

// ---------- determinism ----------
export function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// Libraries that call Math.random at setup (Stars, Sparkles, three.quarks): build them inside seeded().
export function seeded(seed, build) {
  const real = Math.random; Math.random = mulberry32(seed);
  try { return build(); } finally { Math.random = real; }
}

// ---------- post stack: bloom, god rays, chroma, ACES, vignette, grain ----------
// sun: the Mesh that emits god rays (transparent: true, depthWrite: false). Call fx.render(t) instead of renderer.render.
export function makePost(renderer, scene, camera, { sun = null, bloom = 0.55, rays = 0.21, grain = 0.12, chroma = 0.0007, vignette = 0.5 } = {}) { // glow -35 % (director, 2026-12-11)
  renderer.toneMapping = THREE.NoToneMapping;
  const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType, multisampling: 4 });
  composer.addPass(new RenderPass(scene, camera));
  const fxA = [new BloomEffect({ mipmapBlur: true, intensity: bloom, luminanceThreshold: 1.05, luminanceSmoothing: 0.3, radius: 0.7 })];
  if (sun) fxA.unshift(new GodRaysEffect(camera, sun, { density: 0.9, decay: 0.9, weight: 0.22, exposure: rays, samples: 72, clampMax: 1, blur: true }));
  const noise = new NoiseEffect({ premultiply: true, blendFunction: BlendFunction.OVERLAY });
  noise.blendMode.opacity.value = grain;
  const passes = [
    new EffectPass(camera, ...fxA),
    new EffectPass(camera, new ChromaticAberrationEffect({ offset: new THREE.Vector2(chroma, chroma), radialModulation: true, modulationOffset: 0.35 })),
    new EffectPass(camera, new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }), new VignetteEffect({ offset: 0.32, darkness: vignette }), noise),
  ];
  passes.forEach((p) => composer.addPass(p));
  return {
    composer,
    setSize: (w, h) => composer.setSize(w, h, false),
    // Seek-safe: delta 0, and the shared time uniform set from t (grain and any time-based effect follow t).
    render(t) { passes.forEach((p) => { p.fullscreenMaterial.time = t; }); composer.render(0); },
  };
}

// ---------- cel-shaded boiling sun (custom-shader-material on MeshBasicMaterial) ----------
const NOISE_GLSL = /* glsl */ `
float h31(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int k = 0; k < 5; k++) { s += a * vnoise(p); p = p * 2.03 + 11.7; a *= 0.5; } return s; }`;

// bands: number of flat colour steps (4 = brand cel look; 0 = smooth). Colours are HDR so bloom picks them up.
export function sunMaterial({ bands = 4, scale = 2.4, speed = 0.18, hot = 1.0 } = {}) {
  const uniforms = { uTime: { value: 0 }, uBands: { value: bands }, uScale: { value: scale }, uSpeed: { value: speed }, uHot: { value: hot } };
  const mat = new CustomShaderMaterial({
    baseMaterial: THREE.MeshBasicMaterial, transparent: true, depthWrite: false, uniforms,
    vertexShader: /* glsl */ `varying vec3 vP; varying vec3 vN; void main(){ vP = position; vN = normalize(normalMatrix * normal); }`,
    fragmentShader: /* glsl */ `uniform float uTime, uBands, uScale, uSpeed, uHot; varying vec3 vP; varying vec3 vN; ${NOISE_GLSL}
      void main(){
        vec3 p = normalize(vP) * uScale;
        vec3 w = vec3(fbm(p + uTime * uSpeed), fbm(p - uTime * uSpeed * 0.7 + 4.1), 0.0);
        float n = fbm(p * 1.7 + w * 1.4 + vec3(0.0, 0.0, uTime * uSpeed));
        float rim = pow(1.0 - clamp(vN.z, 0.0, 1.0), 2.0);
        float v = clamp(n * 1.15 - 0.08 + rim * 0.35, 0.0, 1.0);
        if (uBands > 0.5) v = floor(v * uBands + 0.5) / uBands;
        vec3 c0 = vec3(0.95, 0.30, 0.05), c1 = vec3(1.15, 0.58, 0.10), c2 = vec3(1.3, 0.92, 0.24), c3 = vec3(1.9, 1.5, 0.6);
        vec3 col = v < 0.34 ? mix(c0, c1, v / 0.34) : v < 0.67 ? mix(c1, c2, (v - 0.34) / 0.33) : mix(c2, c3, (v - 0.67) / 0.33);
        csm_DiffuseColor = vec4(col * uHot, 1.0);
      }`,
  });
  mat.userData.update = (t) => { uniforms.uTime.value = t; };
  return mat;
}

// ---------- orbit trail (meshline): a closed ring with a dash that travels as f(t) ----------
export function orbitTrail({ radius = 2, euler = new THREE.Euler(), color = new THREE.Color(2.0, 1.4, 0.5), width = 0.02, opacity = 0.55, dash = 0.06, speed = 0.08, res = new THREE.Vector2(1080, 1920) } = {}) {
  const q = new THREE.Quaternion().setFromEuler(euler), pts = [];
  for (let i = 0; i <= 160; i++) { const a = (i / 160) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius).applyQuaternion(q)); }
  const geo = new MeshLineGeometry(); geo.setPoints(pts);
  const mat = new MeshLineMaterial({ color, lineWidth: width, resolution: res, transparent: true, opacity, dashArray: dash, dashRatio: 0.55, depthWrite: false, sizeAttenuation: 1 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.update = (t) => { mat.uniforms.dashOffset.value = -t * speed; };
  return mesh;
}

// ---------- check: same t -> same pixels, whatever was drawn before ----------
export function pixelHash(gl) {
  const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
  let x = 2166136261; for (let i = 0; i < px.length; i += 7) { x ^= px[i]; x = Math.imul(x, 16777619); } return (x >>> 0).toString(16);
}
