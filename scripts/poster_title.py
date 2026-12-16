#!/usr/bin/env python3
"""Put the hook title over poster variants in HTML and snapshot them to PNG with HyperFrames.

    python3 scripts/poster_title.py POSTER_DIR TAG "A=¿Megaestructuras [alienígenas]?" "B=7 estrellas [sospechosas]" [--brand clientes/<cliente>]

POSTER_DIR holds TAG/variants/variant-N.jpg (from scripts/poster.py). Words in [brackets] take the accent colour.
Writes POSTER_DIR/TAG-<wording>-vN.html and POSTER_DIR/out/TAG-<wording>-vN.png (1080x1920).
"""
import argparse, html, pathlib, re, shutil, subprocess, sys

TEMPLATE = """<!doctype html>
<html><head><meta charset="utf-8">
<style>
@font-face {{ font-family: "Chakra Petch"; font-weight: 700; src: url("assets/fonts/ChakraPetch-700.woff2") format("woff2"); }}
@font-face {{ font-family: "Chakra Petch"; font-weight: 600; src: url("assets/fonts/ChakraPetch-600.woff2") format("woff2"); }}
html, body {{ margin: 0; background: #000; }}
#root {{ position: relative; width: 1080px; height: 1920px; overflow: hidden; }}
#art {{ position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }}
#shade {{ position: absolute; inset: 0; background: linear-gradient(180deg, rgba(10,4,24,.78) 0%, rgba(10,4,24,.35) 28%, rgba(10,4,24,0) 42%); }}
/* Reels safe zone: title lives between y=250 and y=760, x=80..1000 */
#title {{ position: absolute; left: 80px; right: 80px; top: 260px; text-align: center;
  font-family: "Chakra Petch"; font-weight: 700; font-size: {size}px; line-height: .98; letter-spacing: -0.01em;
  color: #fff; -webkit-text-stroke: 10px {ink}; paint-order: stroke fill;
  text-shadow: 0 10px 0 {ink}, 0 18px 40px rgba(0,0,0,.55); }}
#title em {{ font-style: normal; color: {accent}; }}
#kicker {{ position: absolute; left: 0; right: 0; top: 190px; text-align: center; font-family: "Chakra Petch"; font-weight: 600;
  font-size: 34px; letter-spacing: .18em; color: {accent}; text-shadow: 0 2px 10px rgba(0,0,0,.8); }}
</style></head>
<body>
<div id="root" data-composition-id="poster" data-start="0" data-duration="1" data-width="1080" data-height="1920">
  <img id="art" class="clip" src="{img}" data-start="0" data-duration="1" data-track-index="0" data-track-kind="graphics">
  <div id="shade" class="clip" data-start="0" data-duration="1" data-track-index="1" data-track-kind="graphics"></div>
{kicker}  <div id="title" class="clip" data-start="0" data-duration="1" data-track-index="3" data-track-kind="graphics" data-layout-allow-overflow>{title}</div>
</div>
<script>
// Fit: shrink the title until its longest word fits the safe width (no hyphenation, no clipping).
document.fonts.ready.then(() => {{ const t = document.getElementById("title"); let s = {size};
  while (s > 60 && (t.scrollWidth > t.clientWidth + 1 || t.offsetHeight > 520)) {{ s -= 4; t.style.fontSize = s + "px"; }} }});
window.__timelines = window.__timelines || {{}}; window.__timelines["poster"] = {{ duration: () => 1, time: () => 0, seek() {{}}, pause() {{}}, progress() {{}}, totalDuration: () => 1 }};</script>
</body></html>
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("dir", type=pathlib.Path)
    ap.add_argument("tag")
    ap.add_argument("--kicker", default="", help="small line above the title; off by default")
    ap.add_argument("wordings", nargs="+", help='NAME=text, [word] = accent')
    ap.add_argument("--brand", type=pathlib.Path, default=pathlib.Path("clientes/codexmaker"))
    ap.add_argument("--size", type=int, default=150)
    a = ap.parse_args()

    root = a.dir
    fonts = root / "assets" / "fonts"
    fonts.mkdir(parents=True, exist_ok=True)
    for f in (a.brand / "marca" / "fonts").glob("ChakraPetch-*.woff2"):
        shutil.copy(f, fonts / f.name)
    art = root / "assets" / a.tag
    art.mkdir(parents=True, exist_ok=True)
    variants = sorted((root / a.tag / "variants").glob("variant-*.*"))
    variants = [v for v in variants if v.suffix in (".jpg", ".png", ".webp")]
    if not variants:
        sys.exit(f"no variants in {root / a.tag / 'variants'}")

    out = root / "out"
    out.mkdir(exist_ok=True)
    for w in a.wordings:
        name, text = w.split("=", 1)
        title = re.sub(r"\[(.+?)\]", r"<em>\1</em>", html.escape(text))
        for v in variants:
            shutil.copy(v, art / v.name)
            n = v.stem.split("-")[-1]
            page = root / f"{a.tag}-{name}-v{n}.html"
            page.write_text(TEMPLATE.format(img=f"assets/{a.tag}/{v.name}", title=title, kicker=(f'  <div id="kicker" class="clip" data-start="0" data-duration="1" data-track-index="2" data-track-kind="graphics">{html.escape(a.kicker)}</div>\n' if a.kicker else ""),
                                            size=a.size, ink="#21004A", accent="#00DDF7"))
            snap = root / ".snap" / page.stem
            subprocess.run(["npx", "-y", "hyperframes", "snapshot", str(page), "--at", "0.5", "--no-end", "-o", str(snap)],
                           check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            png = next(p for p in snap.glob("*.png") if "sheet" not in p.name)
            shutil.copy(png, out / f"{page.stem}.png")
            print(out / f"{page.stem}.png")


if __name__ == "__main__":
    main()
