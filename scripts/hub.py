"""Codexmaker Hub agent API client. Key: CODEXMAKER_HUB in .env (sent as x-api-key, never printed).

    python3 -I scripts/hub.py clients
    python3 -I scripts/hub.py channels <clientId>
    python3 -I scripts/hub.py posts <clientId>
    python3 -I scripts/hub.py probe <url> [video|image]
    python3 -I scripts/hub.py create <clientId> <body.json>
    python3 -I scripts/hub.py patch <postId> <body.json>
    python3 -I scripts/hub.py delete <postId>
    python3 -I scripts/hub.py brief-pull <cliente> <canal>
    python3 -I scripts/hub.py brief-set <clientId> <brief.json>

brief-pull: one GET /clients, finds the Hub client of the canal (redes.config -> hub.canales),
writes clientes/<cliente>/canales/<canal>.brief.json and says whether it changed. Agents read that
file, never the API. brief-set replaces the client's whole brief (PATCH /clients/{id}).

Prints the JSON response. Exit 1 on an HTTP error (status and body on stdout).
There is deliberately no "publish now" command: posts are only scheduled.
"""
import json
import os
import pathlib
import sys
import urllib.error
import urllib.request

BASE = os.environ.get("CODEXMAKER_HUB_URL", "https://qwovi42991.execute-api.us-east-2.amazonaws.com/agent")
ROOT = pathlib.Path(__file__).resolve().parent.parent


def key() -> str:
    if os.environ.get("CODEXMAKER_HUB"):
        return os.environ["CODEXMAKER_HUB"]
    for line in (ROOT / ".env").read_text(encoding="utf-8").splitlines():
        if line.startswith("CODEXMAKER_HUB="):
            return line.split("=", 1)[1].strip().strip('"').strip("'")
    sys.exit("CODEXMAKER_HUB missing from .env")


def call(method: str, path: str, body=None) -> int:
    data = None if body is None else json.dumps(body).encode()
    req = urllib.request.Request(BASE + path, data=data, method=method,
                                 headers={"x-api-key": key(), "content-type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            raw = r.read().decode() or "{}"
            print(json.dumps(json.loads(raw), ensure_ascii=False, indent=2))
            return 0
    except urllib.error.HTTPError as e:
        print(json.dumps({"status": e.code, "body": e.read().decode()[:2000]}, ensure_ascii=False))
        return 1


def fetch(method: str, path: str, payload=None):
    data = None if payload is None else json.dumps(payload).encode()
    req = urllib.request.Request(BASE + path, data=data, method=method,
                                 headers={"x-api-key": key(), "content-type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode() or "{}")


def brief_pull(cliente: str, canal: str) -> int:
    base = ROOT / "clientes" / cliente
    hub = json.loads((base / "redes.config").read_text(encoding="utf-8")).get("hub", {}).get("canales", {})
    client_id = hub.get(canal)
    if not client_id:
        sys.exit(f"redes.config: falta hub.canales.{canal} (ID del cliente del Hub)")
    client = next((c for c in fetch("GET", "/clients") if c.get("id") == client_id), None)
    if not client:
        sys.exit(f"El Hub no tiene el cliente {client_id}")
    brief = client.get("brief")
    if not brief:
        sys.exit(f"El cliente {client['name']} no tiene brief en el Hub")
    out = base / "canales" / f"{canal}.brief.json"
    old = json.loads(out.read_text(encoding="utf-8")) if out.exists() else {}
    changed = old.get("updatedAt") != brief.get("updatedAt")
    if changed:
        snap = {"_hub": {"client_id": client_id, "client_name": client["name"],
                         "nota": "Copia del brief del Hub. No se edita a mano: se cambia en el Hub y se baja con brief-pull."},
                **brief}
        out.write_text(json.dumps(snap, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    locked = lambda p: p.get("adjacent") and brief.get("stage") != "niche-out"
    print(json.dumps({
        "archivo": str(out.relative_to(ROOT)),
        "cambio": changed,
        "updatedAt": brief.get("updatedAt"),
        "stage": brief.get("stage"),
        "pilares_abiertos": [{"id": p["id"], "name": p["name"], "share": p["share"]} for p in brief["pillars"] if not locked(p)],
        "pilares_bloqueados": [p["name"] for p in brief["pillars"] if locked(p)],
        "cadence": brief.get("cadence"),
    }, ensure_ascii=False, indent=2))
    return 0


def body(path: str):
    return json.loads(pathlib.Path(path).read_text(encoding="utf-8"))


def main(a: list[str]) -> int:
    cmds = {
        "clients": lambda: call("GET", "/clients"),
        "channels": lambda: call("GET", f"/clients/{a[1]}/channels"),
        "posts": lambda: call("GET", f"/clients/{a[1]}/posts"),
        "probe": lambda: call("POST", "/media/probe", {"url": a[1], **({"kind": a[2]} if len(a) > 2 else {})}),
        "create": lambda: call("POST", f"/clients/{a[1]}/posts", body(a[2])),
        "patch": lambda: call("PATCH", f"/posts/{a[1]}", body(a[2])),
        "delete": lambda: call("DELETE", f"/posts/{a[1]}"),
        "brief-pull": lambda: brief_pull(a[1], a[2]),
        "brief-set": lambda: call("PATCH", f"/clients/{a[1]}", {"brief": body(a[2])}),
    }
    if not a or a[0] not in cmds:
        print(__doc__)
        return 2
    return cmds[a[0]]()


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
