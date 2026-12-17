---
name: science-reel
description: Build a vertical 9:16 reel (science, space, "how it works", or any narrative format) from an approved guion and storyboard - a Three.js world inside HyperFrames, the channel's mascot, a live data card, stamps, a comment CTA and a seamless loop tied to the last line, voiced with fish.audio. Use in brand-video-agent's `construir` task, or when asked for a "reel", "tiktok", "short", "explícalo en 3D", "video de ciencia".
---

# Reel

The story is already decided: `guion.md` and `storyboard.md` come from `lore-script-master`, approved by the user. This skill turns them into a video in the channel's fixed style. Never rewrite a voice line; if one fails on screen, report it.

Keeps from before: facts from a primary source, the Three.js world, the live card, the stamps, the comment CTA, the seamless loop. Reference build: `clientes/codexmaker/archivo/films/great-filter-v2-reel/master/`.

## 1. Inputs

| File | Gives |
| --- | --- |
| `guion.md` | voice lines `01-…`, `02-…` (text spoken as written there) |
| `storyboard.md` | per scene: time, what is seen, on-screen text, rhythm |
| `fuentes.md` | the only facts allowed on screen (card, stamps, captions) |
| `canales/<canal>.md` | fixed style: palette, fonts, mascot, layout bands, voice, music, CTAs |
| `propuesta.md` | the approved world, props and frames |

## 2. Frame 0 first

The guion opens with its most striking moment; frame 0 shows it. Before anything else, build frame 0 alone and snapshot it: on mute, one subject already moving, ≤6 words on screen in 0–1 s, it passes "would I stay?" (`references/first-second.md`). If it fails, fix frame 0, not the rest.

**When the guion uses a format with a timing table** (La Prueba / El Contador in `canales/codexmaker-labs.md`). Other formats (storytime, POV, misterio, top…) follow their storyboard: frame 0 is still the most striking moment, already moving. Frame 0 is the arena with the 3–4 contestants on the start line, labelled and already moving (Prueba), or the counter already running from 0 (Contador), with the question on top. Never a baked-in cover: the poster is a separate file in `miniaturas/`. Build the beats from the table: bet with a 3-2-1 countdown at 1–3 s, the race or counter with a live per-lane HUD (timer, speed, distance), result podium, slow replay with the card, a second twist round, and "¿Le atinaste?" back to the start line. Uma contestants are 2D sprite sheets from `Models/UmaMusume/<name>/` (frames per sheet in `config.txt`) shown as Three.js billboards; working race code with umas: `clientes/codexmaker/trabajos/2026-12-13-software-01/video/proyecto/` (`build.mjs`, `lib/space.js`).

## 3. Voice before build

`fish-voice` agent: one WAV per guion line into `video/proyecto/assets/audio/vo/`, with the channel's voice. `build.mjs` reads the durations and times every scene, caption, stamp and SFX from them; no timing is typed by hand. Length is whatever the guion gives.

## 4. Build

1. `npx hyperframes init <trabajo>/video/proyecto`, `npm install three`, copy `three.module.js` + `three.core.js` to `lib/`.
2. Start from `templates/` (see `templates/README.md` for what is common and what is per format): `build.mjs` at the root, `space.js` + `lib/fx/` (from `/space-fx`) in `lib/`.
3. Fill from the storyboard: `IDS`/`LINES` = guion lines, `PLAY`/`CUE` = storyboard scenes and their cue words, `STAMPS` = the storyboard's on-screen punches (3–5, ≥6 s apart), card `PANES` = one `fuentes.md` fact per scene, CTA options from the guion's close.
4. Channel assets from `clientes/<cliente>/marca/` and `clientes/<cliente>/assets/` (mascot `.glb`, faces, fonts, logo, avatar), copied into `assets/`.
5. Rules: `references/three-world.md` (3D), `references/layout-9x16.md` (bands, type, GSAP), `references/illustrate.md` (every line shows its verb), `references/hooks.md` (how the 6 guion steps land on screen). Light, glow, particles, real-looking planets: `/space-fx`.
6. **Loop:** the last line of the guion connects to the first; the last frame cuts back to frame 0 on that line's final word so the rewatch is seamless.

## 5. Look, fix, look again

`check --json` until 0 errors. Snapshot ~15 moments (frame 0, each storyboard scene, each stamp, CTA, last frame) into `tmp/`, tile them into one sheet with ffmpeg and read it against the storyboard: each scene must tell its part on mute. Expect three rounds. Past failures: `references/layout-9x16.md` "Failures seen".

## 6. Export

`render --quality delivery` → `loudnorm=I=-14:TP=-1.5` with `-c:v copy` → `video/<slug>.mp4`. Verify with `ffprobe` (1080×1920, 30 fps, duration) and SSIM of frame 0 vs last frame ≥ 0.98. When the guion uses a format with a timing table, run `python3 -I scripts/hook_check.py video/<slug>.mp4 --entrega <s>` with the ENTREGA second taken from the built timeline (the cue where the race starts or the counter hits the number); it must exit 0 (motion in 0–2 s, length in range, ENTREGA ≤ 5 s). If it fails, fix the opening, not the rest. Key frames to `frames/`, cover to `miniaturas/` (`brand-film/references/poster.md`). Captions and metrics are not this skill's job (`social-media-agent`).

## Done when

Frame 0 passes on mute, `hook_check.py` exits 0 where the guion uses a format with a timing table, every storyboard scene is on screen in order, every on-screen fact is in `fuentes.md`, the loop matches, and `video/`, `frames/` and `miniaturas/` hold the verified files.
