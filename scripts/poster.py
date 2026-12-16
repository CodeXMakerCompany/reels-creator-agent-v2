#!/usr/bin/env python3
"""Repaint a hero still into poster variants with Gemini image editing (Nano Banana).

    python3 scripts/poster.py STILL.png OUT_DIR [--n 3] [--prompt "..."] [--model gemini-3.1-flash-image]

Reads GEMINI_AI_STUDIO (or GEMINI_API_KEY) from the repo .env. No text in the image:
the title goes on top in HTML (poster/index.html).
"""
import argparse, base64, json, mimetypes, os, pathlib, sys, urllib.request, urllib.error

ROOT = pathlib.Path(__file__).resolve().parent.parent

DEFAULT_PROMPT = (
    "Edit this frame from our animated reel into a vertical movie-poster key art. "
    "Keep the same characters, their designs, colours and the overall layout. "
    "Remove every piece of text, caption, card, label and UI overlay. "
    "Push the scale: the main body bigger and more dramatic, the characters closer to camera. "
    "Stronger rim light, deeper space behind with nebula depth, painted toon finish, crisp edges. "
    "Leave calm dark space in the top third for a title. No text, no letters, no logos."
)


# Default. Repaints read as AI slop (director, 2026-12-11): keep our own 3D render, only grade it.
POLISH_PROMPT = (
    "This is a frame rendered from our own 3D animated reel. Do NOT redraw, repaint or restyle anything: "
    "keep the exact 3D render look, the exact character model, face, eyes, hair, suit, pose, proportions and expression, "
    "the exact Sun with its face and rays, and the exact framing. Keep it a 3D render, not an illustration or painting. "
    "Only improve the lighting: a warm golden rim light from the Sun on the girl's hair and shoulders, slightly richer contrast, "
    "a very faint deep-purple nebula far in the background, subtle film grain. No text, no letters, no new objects."
)


# Thumbnail default (director, 2026-12-12): free hand to improve the chibi's 3D details so her model defects disappear,
# while she stays the same character and the scene, props and framing stay ours. One pass: polish + fix.
FINISH_PROMPT = (
    "This is a frame rendered from our own 3D animated reel, to become a YouTube Shorts thumbnail. Keep the composition, the framing, "
    "the props (every planet, sign, UFO and object, with any text on them exactly as written) and the lighting direction. "
    "You have full freedom to improve the girl's 3D details so she looks like a polished, high-end 3D figure: re-sculpt her hair into "
    "clean glossy strands with a crisp silhouette and the ahoge, make her face flawless (smooth skin, clean big cyan eyes with highlights, "
    "a cute clear expression), clean gloves and fingers, tidy suit panels, folds and seams, fix any clipping, broken outlines or lumpy shapes. "
    "She must stay the same character: chibi proportions, silver short hair with an ahoge, cyan eyes, white and teal space suit with blue trims "
    "and a glowing chest disc, same pose and expression. Keep it a 3D render, not a flat illustration. Add a warm rim light from the planet, "
    "richer contrast, a faint deep-purple nebula in the empty top area and subtle grain. No new text, no letters, no logos."
)

# Second pass on a polished variant: hide the chibi model's 3D defects without changing her design.
CLEANUP_PROMPT = (
    "This is a frame from our own 3D animated reel. Keep the exact same image: same character design, face, eye shape and colour, "
    "hair silhouette and ahoge, suit colours and panels, pose, expression, background, lighting and framing. Keep it a 3D render. "
    "Only fix the 3D model's defects on the girl: smooth the lumpy, wavy hair surfaces into clean sculpted strands; make the dark "
    "ink outlines on the hair continuous and even, no broken or doubled lines; remove the seam creases and stray lines around the "
    "mouth and cheeks so the skin is smooth; clean the gloves into tidy fingers with crisp cuffs; fix any clipping where the hair, "
    "cuffs and sleeves intersect; tidy the suit's soft blobby folds. Do not add or remove anything else. No text."
)


def key():
    env = ROOT / ".env"
    if env.exists():
        for line in env.read_text().splitlines():
            if "=" in line and not line.lstrip().startswith("#"):
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))
    k = os.environ.get("GEMINI_AI_STUDIO") or os.environ.get("GEMINI_API_KEY")
    if not k:
        sys.exit("No GEMINI_AI_STUDIO / GEMINI_API_KEY in .env")
    return k


def edit(api_key, model, image, prompt, aspect, size=None):
    mime = mimetypes.guess_type(image)[0] or "image/png"
    body = {
        "contents": [{"parts": [
            {"inline_data": {"mime_type": mime, "data": base64.b64encode(image.read_bytes()).decode()}},
            {"text": prompt},
        ]}],
        "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": aspect, **({"imageSize": size} if size else {})}},
    }
    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json", "x-goog-api-key": api_key},
    )
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            data = json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"Gemini {e.code}: {e.read().decode()[:600]}")
    for cand in data.get("candidates", []):
        for part in cand.get("content", {}).get("parts", []):
            blob = part.get("inline_data") or part.get("inlineData")
            if blob:
                return base64.b64decode(blob["data"]), blob.get("mime_type") or blob.get("mimeType")
    sys.exit(f"No image returned: {json.dumps(data)[:600]}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("still", type=pathlib.Path)
    ap.add_argument("out", type=pathlib.Path)
    ap.add_argument("--n", type=int, default=3)
    ap.add_argument("--prompt", default=DEFAULT_PROMPT)
    ap.add_argument("--extra", default="", help="appended to the prompt (shot-specific notes)")
    ap.add_argument("--model", default="gemini-3.1-flash-image")
    ap.add_argument("--aspect", default="9:16")
    ap.add_argument("--size", default="2K", help="1K, 2K or 4K (where the model supports it)")
    ap.add_argument("--mode", choices=["finish", "polish", "cleanup", "repaint"], default="finish")
    a = ap.parse_args()
    k = key()
    a.out.mkdir(parents=True, exist_ok=True)
    base = a.prompt if a.prompt != DEFAULT_PROMPT or a.mode == "repaint" else CLEANUP_PROMPT if a.mode == "cleanup" else FINISH_PROMPT if a.mode == "finish" else POLISH_PROMPT
    prompt = (base + " " + a.extra).strip()
    (a.out / "prompt.txt").write_text(f"model: {a.model}\nstill: {a.still}\n\n{prompt}\n")
    for i in range(1, a.n + 1):
        img, mime = edit(k, a.model, a.still, prompt, a.aspect, a.size)
        ext = mimetypes.guess_extension(mime or "image/png") or ".png"
        p = a.out / f"variant-{i}{ext}"
        p.write_bytes(img)
        print(p)


if __name__ == "__main__":
    main()
