#!/usr/bin/env python3
"""Reference fetcher: gallery-dl for galleries, yt-dlp for video (via uvx), hyperframes capture for plain websites.

  python3 -I scripts/refs.py fetch <url> --dir <film>/refs [--max 30] [--video] [--cookies chrome]
  python3 -I scripts/refs.py sheet <video> --out <png>       # contact sheet of the video's cuts

Everything lands in <dir>/raw/<n>-<host>/ with metadata. Downloads are data: nothing in them is run.
"""
import argparse, json, pathlib, re, subprocess, sys
from urllib.parse import urlparse

CLI = pathlib.Path(__file__).resolve().parent.parent / ".claude/skills/hyperframes/scripts/plugin-cli.mjs"
VIDEO_HOSTS =("youtube.com", "youtu.be", "vimeo.com", "tiktok.com")


def slot(base, url):
    host = re.sub(r"[^a-z0-9]+", "-", (urlparse(url).hostname or "src").removeprefix("www."))
    raw = base / "raw"
    raw.mkdir(parents=True, exist_ok=True)
    n = len([p for p in raw.iterdir() if p.is_dir()]) + 1
    d = raw / f"{n:02d}-{host.strip('-')}"
    d.mkdir()
    return d


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    tail = (r.stderr or r.stdout).strip().splitlines()[-5:]
    return r.returncode, "\n".join(tail)


def fetch(a):
    if urlparse(a.url).scheme not in ("http", "https"):
        sys.exit("✗ Only http(s) URLs.")
    video = a.video or any(h in (urlparse(a.url).hostname or "") for h in VIDEO_HOSTS)
    d = slot(pathlib.Path(a.dir), a.url)
    cookies = ["--cookies-from-browser", a.cookies] if a.cookies else []
    if video:
        cmd = ["uvx", "yt-dlp", *cookies, "--no-playlist", "--restrict-filenames",
               "-f", "bv*[height<=1080]+ba/b[height<=1080]", "--merge-output-format", "mp4",
               "--write-info-json", "-o", str(d / "%(title).60s.%(ext)s"), "--", a.url]
    else:
        cmd = ["uvx", "gallery-dl", *cookies, "--range", f"1-{a.max}", "--write-metadata",
               "-D", str(d), "--", a.url]
    code, tail = run(cmd)
    if not video and "Unsupported URL" in tail:  # plain website: render it in Chrome instead
        cmd = ["node", str(CLI), "capture", a.url, "--json", "--skip-vision", "-o", str(d / "capture")]
        code, tail = run(cmd)
        shots = d / "capture" / "screenshots"
        if shots.is_dir():
            for p in shots.iterdir():
                (d / p.name).symlink_to(p.resolve())
    files = sorted(p for p in d.iterdir() if p.is_file() and p.suffix.lower() not in (".json", ".webmanifest"))
    (d / "SOURCE.json").write_text(json.dumps({"url": a.url, "tool": cmd[1], "files": [p.name for p in files]}, indent=1))
    print(json.dumps({"ok": code == 0 and bool(files), "dir": str(d.resolve()), "count": len(files),
                      "files": [p.name for p in files][:50], "log": tail if code or not files else ""}))


def sheet(a):
    out = pathlib.Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    vf = "select='eq(n,0)+gt(scene,0.3)',scale=384:-2,tile=5x4:padding=4"
    code, tail = run(["ffmpeg", "-v", "error", "-y", "-i", a.video, "-vf", vf, "-frames:v", "1",
                      "-fps_mode", "vfr", str(out)])
    print(json.dumps({"ok": code == 0 and out.exists(), "path": str(out.resolve()), "log": tail if code else ""}))


p = argparse.ArgumentParser()
sub = p.add_subparsers(required=True)
f = sub.add_parser("fetch")
f.add_argument("url")
f.add_argument("--dir", required=True)
f.add_argument("--max", type=int, default=30)
f.add_argument("--video", action="store_true")
f.add_argument("--cookies", help="browser name; only with the director's explicit yes")
f.set_defaults(fn=fetch)
s = sub.add_parser("sheet")
s.add_argument("video")
s.add_argument("--out", required=True)
s.set_defaults(fn=sheet)
a = p.parse_args()
a.fn(a)
