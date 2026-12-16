#!/usr/bin/env python3
"""fish.audio client for the brand-videos agent. Stdlib only; never prints the key.

  python3 -I scripts/fish.py voices                      # the account's own voices
  python3 -I scripts/fish.py tts --voice <_id> --text-file vo.txt --out assets/audio/vo.mp3 \
      [--language es-MX] [--format mp3|wav] [--speed 1.0] [--model s2.1-pro-free]

Key: FISH_API_KEY in ./.env or the environment, else MIRO_FISH_KEY in ~/skills-arsenal/.env.
"""
import argparse, json, os, pathlib, subprocess, sys, urllib.error, urllib.request

API = "https://api.fish.audio"
FREE_MODEL = "s2.1-pro-free"
ENV_FILES = [(pathlib.Path(".env"), "FISH_API_KEY"),
             (pathlib.Path.home() / "skills-arsenal/.env", "MIRO_FISH_KEY")]


def key():
    if os.environ.get("FISH_API_KEY"):
        return os.environ["FISH_API_KEY"]
    for path, name in ENV_FILES:
        if path.is_file():
            for line in path.read_text().splitlines():
                k, _, v = line.partition("=")
                if k.strip() == name and v.strip():
                    return v.strip().strip("'\"")
    sys.exit("✗ No fish.audio key. Put FISH_API_KEY=... in .env (gitignored). Never paste it in chat.")


def call(method, path, body=None, headers=None):
    h = {"Authorization": f"Bearer {key()}", **(headers or {})}
    data = None
    if body is not None:
        data = json.dumps(body).encode()
        h["Content-Type"] = "application/json"
    req = urllib.request.Request(API + path, data=data, headers=h, method=method)
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        msg = e.read().decode(errors="replace")[:300]
        hint = {401: "key bad or revoked: reissue at fish.audio/app/api-keys",
                402: f"paid model or no credit: use --model {FREE_MODEL}",
                429: "concurrency cap: one request at a time, retry later"}.get(e.code, "")
        sys.exit(f"✗ HTTP {e.code}: {msg}\nFix: {hint}")


def voices(_):
    d = json.loads(call("GET", "/model?self=true&page_size=50"))
    print("#\tstate\tlanguages\ttitle\tid")
    for i, m in enumerate(d.get("items", []), 1):
        print(f"{i}\t{m.get('state')}\t{','.join(m.get('languages') or [])}\t{m.get('title')}\t{m['_id']}")


def model(a):
    m = json.loads(call("GET", f"/model/{a.id}"))
    author = m.get("author") or {}
    print(json.dumps({k: m.get(k) for k in ("_id", "title", "description", "type", "state", "visibility",
                                            "languages", "tags", "like_count", "task_count")}
                     | {"author": author.get("nickname")}, ensure_ascii=False, indent=1))


def is_audio(b, fmt):
    if fmt == "wav":
        return b[:4] == b"RIFF"
    return b[:3] == b"ID3" or (len(b) > 1 and b[0] == 0xFF and (b[1] & 0xE0) == 0xE0)


def tts(a):
    text = pathlib.Path(a.text_file).read_text().strip()
    if not text:
        sys.exit("✗ Empty text file.")
    body = {"text": text, "reference_id": a.voice, "format": a.format, "normalize": True,
            "language": a.language}
    if a.format == "mp3":
        body["mp3_bitrate"] = 128
    if a.speed != 1.0:
        body["prosody"] = {"speed": a.speed}
    audio = call("POST", "/v1/tts", body, {"model": a.model})
    if not is_audio(audio, a.format):
        sys.exit(f"✗ Not audio, nothing written: {audio[:300].decode(errors='replace')}")
    out = pathlib.Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(audio)
    dur = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "default=nw=1:nk=1", str(out)], capture_output=True, text=True).stdout.strip()
    print(json.dumps({"ok": True, "path": str(out.resolve()), "bytes": len(audio),
                      "duration_s": float(dur) if dur else None, "voice": a.voice, "model": a.model}))


p = argparse.ArgumentParser()
sub = p.add_subparsers(required=True)
sub.add_parser("voices").set_defaults(fn=voices)
mo = sub.add_parser("model")
mo.add_argument("id")
mo.set_defaults(fn=model)
t = sub.add_parser("tts")
t.add_argument("--voice", required=True)
t.add_argument("--text-file", required=True)
t.add_argument("--out", required=True)
t.add_argument("--language", default="es-MX")
t.add_argument("--format", default="mp3", choices=["mp3", "wav"])
t.add_argument("--speed", type=float, default=1.0)
t.add_argument("--model", default=FREE_MODEL)
t.set_defaults(fn=tts)
a = p.parse_args()
a.fn(a)
