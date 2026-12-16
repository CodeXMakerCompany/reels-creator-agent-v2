#!/usr/bin/env python3
"""Revisión automática del inicio de un reel (formatos La Prueba / El Contador).

  python3 -I scripts/hook_check.py <video.mp4> [--entrega 4.2] [--max 45] [--min 25]

Mide con ffmpeg:
  - movimiento en 0–2 s (YDIF medio entre cuadros a 10 fps): falla si < 6, que es una portada quieta
  - duración dentro de [min, max]
  - segundo de la ENTREGA (lo pasa el agente desde el storyboard/build): falla si > 5
Sale con código 1 si algo falla. Referencias medidas el 2026-12-14: Dyson ≈22, Lagrange ≈11, Dune ≈3, Deimos ≈4.
"""
import argparse, re, subprocess, sys


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         capture_output=True, text=True).stdout.strip()
    return float(out)


def motion(path, secs=2.0):
    r = subprocess.run(["ffmpeg", "-t", str(secs), "-i", path, "-vf",
                        "fps=10,signalstats,metadata=print:key=lavfi.signalstats.YDIF:file=-", "-f", "null", "-"],
                       capture_output=True, text=True)
    vals = [float(v) for v in re.findall(r"YDIF=([0-9.]+)", r.stdout)][1:]
    return sum(vals) / len(vals) if vals else 0.0


def main():
    a = argparse.ArgumentParser()
    a.add_argument("video")
    a.add_argument("--entrega", type=float, help="segundo en que arranca la prueba o el contador llega a la cifra")
    a.add_argument("--max", type=float, default=45)
    a.add_argument("--min", type=float, default=25)
    a = a.parse_args()

    fails = []
    d = duration(a.video)
    m = motion(a.video)
    print(f"duración {d:.1f} s · movimiento 0–2 s {m:.1f}" + (f" · entrega {a.entrega:.1f} s" if a.entrega is not None else ""))
    if m < 6:
        fails.append(f"cuadro 0 casi quieto (movimiento {m:.1f} < 6): ¿portada metida al inicio?")
    if not a.min <= d <= a.max:
        fails.append(f"duración {d:.1f} s fuera de {a.min:.0f}–{a.max:.0f} s")
    if a.entrega is None:
        fails.append("falta --entrega (segundo de la ENTREGA del storyboard)")
    elif a.entrega > 5:
        fails.append(f"la entrega llega en {a.entrega:.1f} s (> 5 s)")
    for f in fails:
        print("✗", f)
    if not fails:
        print("✓ pasa")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
