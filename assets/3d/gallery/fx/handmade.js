// space-fx hand-made pass: makes cel props read as drawn by a person, not generated.
// - line boil: ink outlines change weight along the contour and re-draw "on twos" (12 fps), like hand-inked animation
// - hatching: diagonal ink strokes in the shadow band only
// - paper grain: a fine print texture that also boils on twos
// - panel lines + rivets (machines): drawn, slightly wobbly lines in object space, so boxes read as built hardware
// - clouds (planets): a slow, hand-cut cloud layer
// Everything is a function of t. Materials are patched in place (a reel's own writes keep working).
import * as THREE from "three";
import { mulberry32 } from "./fx.js";

const HM = { uBoil: { value: 0 }, uRes: { value: 1 } }; // shared: boil frame, render height / 1920
export function setHandmadeRes(height) { HM.uRes.value = height / 1920; }
const boilFrame = (t) => Math.floor(t * 12) / 12;

const NOISE = /* glsl */ `
float hmH(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float hmN(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hmH(i), hmH(i + vec3(1,0,0)), f.x), mix(hmH(i + vec3(0,1,0)), hmH(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hmH(i + vec3(0,0,1)), hmH(i + vec3(1,0,1)), f.x), mix(hmH(i + vec3(0,1,1)), hmH(i + vec3(1,1,1)), f.x), f.y), f.z); }`;

function chain(mat, key, fn) {
  const prev = mat.onBeforeCompile, prevKey = mat.customProgramCacheKey?.() || "";
  mat.onBeforeCompile = (sh, r) => { prev?.call(mat, sh, r); fn(sh); };
  mat.customProgramCacheKey = () => prevKey + "|" + key;
  mat.needsUpdate = true;
}

// ---------- ink outline (inverted hull, BackSide basic): uneven weight + boil ----------
export function patchInkBoil(mat, amount = 0.32) {
  if (mat.userData.hmInk) return mat;
  mat.userData.hmInk = true;
  chain(mat, "hmInk", (sh) => {
    sh.uniforms.uBoil = HM.uBoil; sh.uniforms.uInkAmt = { value: amount };
    sh.vertexShader = "uniform float uBoil, uInkAmt;\n" + NOISE + "\n" + sh.vertexShader.replace("#include <begin_vertex>",
      // the hull is the object scaled ~1.07x: push it in/out along the normal by up to +-amount of that margin
      "#include <begin_vertex>\n{ float n = hmN(position * 3.3 + vec3(uBoil * 7.0)); transformed += normal * (n - 0.45) * uInkAmt * 0.07 * length(position); }");
  });
  return mat;
}

// ---------- toon: hatching in shadow, paper grain, optional panel lines ----------
export function patchToonHand(mat, { panels = 0, hatch = 0.32, grain = 0.06 } = {}) {
  if (mat.userData.hmToon) return mat;
  const U = { uPanels: { value: panels }, uHatch: { value: hatch }, uGrain: { value: grain }, uInk: { value: new THREE.Color(0x21004a) } };
  mat.userData.hmToon = U;
  chain(mat, "hmToon" + (panels > 0 ? "P" : ""), (sh) => {
    Object.assign(sh.uniforms, U, { uBoil: HM.uBoil, uRes: HM.uRes });
    sh.vertexShader = "varying vec3 vHmP; varying vec3 vHmN;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvHmP = position; vHmN = normal;");
    sh.fragmentShader = "uniform float uPanels, uHatch, uGrain, uBoil, uRes; uniform vec3 uInk; varying vec3 vHmP; varying vec3 vHmN;\n" + NOISE + "\n" +
      sh.fragmentShader.replace("#include <opaque_fragment>", /* glsl */ `
      {
        vec3 base = max(diffuseColor.rgb, vec3(0.04));
        float shade = dot(outgoingLight, vec3(0.333)) / dot(base, vec3(0.333));
        // hatching: diagonal strokes, ~11 px apart at 1080x1920, only where the light falls off; strokes jitter on twos
        vec2 fc = gl_FragCoord.xy / max(uRes, 0.1) + vec2(uBoil * 31.0, uBoil * 17.0);
        float wob = hmN(vec3(fc * 0.02, uBoil)) * 4.0;
        float hl = abs(fract((fc.x + fc.y + wob) / 11.0) - 0.5);
        float hatchM = (1.0 - smoothstep(0.1, 0.2, hl)) * (1.0 - smoothstep(0.55, 0.85, shade));
        outgoingLight = mix(outgoingLight, uInk, hatchM * uHatch);
        // panel lines + rivets on the two axes across the face
        if (uPanels > 0.0) {
          vec3 an = abs(normalize(vHmN));
          vec2 q = an.x > max(an.y, an.z) ? vHmP.yz : an.y > an.z ? vHmP.xz : vHmP.xy;
          q *= uPanels; q += 0.025 * sin(q.yx * 1.9 + 1.3); // a slightly unsteady hand, not a wave
          vec2 g = abs(fract(q) - 0.5);
          float line = smoothstep(0.455, 0.49, max(g.x, g.y));
          vec2 rq = fract(q + 0.5) - 0.5; float rivet = 1.0 - smoothstep(0.03, 0.045, length(rq - vec2(0.4)));
          outgoingLight = mix(outgoingLight, uInk, line * 0.5 + rivet * 0.35);
          outgoingLight += vec3(0.06) * smoothstep(0.42, 0.455, max(g.x, g.y)) * (1.0 - line); // tiny highlight beside each seam
        }
        // paper grain, boils on twos
        float gr = hmH(vec3(floor(gl_FragCoord.xy / max(uRes * 2.0, 0.5)), uBoil * 13.0));
        outgoingLight *= 1.0 - uGrain + uGrain * 2.0 * gr;
      }
      #include <opaque_fragment>`);
  });
  return mat;
}

// ---------- clouds: hand-cut white shapes on a slow shell ----------
const cloudTex = (() => {
  let tx = null;
  return () => {
    if (tx) return tx;
    const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d");
    const r = mulberry32(19);
    g.fillStyle = "#000"; g.fillRect(0, 0, 512, 256);
    for (let k = 0; k < 15; k++) {
      const x = r() * 512, y = 40 + r() * 176, w = 22 + r() * 46, n = 2 + Math.floor(r() * 3);
      g.fillStyle = "#fff";
      for (let j = 0; j < n; j++) { g.beginPath(); g.ellipse(x + (j - n / 2) * w * 0.35, y + (r() - 0.5) * 10, w * (0.25 + r() * 0.2), 9 + r() * 9, 0, 0, Math.PI * 2); g.fill(); }
      g.fillRect(x - w * 0.6, y, w * 1.2, 8); // flat bottoms, like cut paper
      if (x > 512 - w) { g.save(); g.translate(-512, 0); for (let j = 0; j < n; j++) { g.beginPath(); g.ellipse(x + (j - n / 2) * w * 0.35, y, w * 0.3, 12, 0, 0, Math.PI * 2); g.fill(); } g.restore(); }
    }
    tx = new THREE.CanvasTexture(c); tx.wrapS = THREE.RepeatWrapping;
    return tx;
  };
})();
export function cloudShell(radius, ramp) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.03, 48, 32),
    new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: ramp || null, alphaMap: cloudTex(), transparent: true, depthWrite: false }));
  m.userData.isClouds = true;
  return m;
}

// ---------- apply to an element ----------
// opts: { panels: freq (0 = none), clouds: bool, hatch, grain, ink }
export function handmade(root, opts = {}) {
  const planets = [], inkCopies = new Map();
  root.traverse((o) => {
    if (o.isSkinnedMesh) return;
    const m = o.material;
    if (!m || Array.isArray(m)) return;
    // ink hulls are shared module-wide and never animated by the reels: patch a copy so other users of the material stay as they were
    if (o.isMesh && m.isMeshBasicMaterial && m.side === THREE.BackSide && opts.ink !== false) { o.material = inkCopies.get(m) || inkCopies.set(m, patchInkBoil(m.clone())).get(m); return; }
    if (o.isMesh && m.isMeshToonMaterial && !o.userData.isClouds) {
      let panels = 0;
      if (opts.panels && !o.isInstancedMesh && o.geometry?.type === "BoxGeometry") { // hull plates only; mirrors, dishes and cones stay clean
        o.geometry.computeBoundingBox(); const s = o.geometry.boundingBox.getSize(new THREE.Vector3());
        panels = opts.panels / Math.max(0.15, Math.max(s.x, s.y, s.z)); // ~opts.panels panels across the longest side
      }
      patchToonHand(m, { panels, hatch: opts.hatch ?? 0.32, grain: opts.grain ?? 0.06 });
      const r = o.geometry?.parameters?.radius;
      if (opts.clouds && o.geometry?.type === "SphereGeometry" && r >= 0.25) planets.push([o, r]);
    }
  });
  let clouds = null;
  if (planets.length) { const [mesh, r] = planets.sort((a, b) => b[1] - a[1])[0]; clouds = cloudShell(r, mesh.material.gradientMap); mesh.add(clouds); }
  const base = root.userData.update;
  root.userData.update = (t, cam) => {
    base?.(t, cam);
    HM.uBoil.value = boilFrame(t);
    if (clouds) clouds.rotation.y = t * 0.06;
  };
  return root;
}

// per-element choices for the gallery (machines get panel lines; planets with weather get clouds)
export const HANDMADE = {
  soho: { panels: 3 }, webb: { panels: 4 }, webbhd: { panels: 4 }, rocket2: { panels: 3 }, gps: { panels: 3 },
  ufo: { panels: 0 }, dish: { panels: 3 }, frocket: { panels: 3 }, roman: { panels: 4 }, ringworld: { panels: 6 },
  earth: { clouds: true }, zoo: { clouds: true }, k1: { clouds: true },
  nova: null, chibi: null, // the director's characters stay as they are
};
