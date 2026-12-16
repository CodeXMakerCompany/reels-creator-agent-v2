"""Single connection point for sending a job's payload.json to the user's server.

Not connected yet: the final format and endpoint are pending. Until then this
only validates the file and sends nothing.

    python3 -I scripts/enviar_payload.py clientes/<cliente>/trabajos/<trabajo>/payload.json
"""
import json
import pathlib
import sys

REQUIRED = ("cliente", "canal", "trabajo", "video", "miniatura", "guion", "captions")


def main() -> int:
    if len(sys.argv) != 2:
        print(__doc__)
        return 2
    data = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
    missing = [k for k in REQUIRED if not data.get(k)]
    if not data.get("video", {}).get("drive_url"):
        missing.append("video.drive_url")
    if missing:
        print(json.dumps({"ok": False, "faltan": missing}, ensure_ascii=False))
        return 1
    # TODO: connect the user's server here (format and endpoint pending).
    print(json.dumps({"ok": True, "enviado": False, "motivo": "envío no configurado"}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
