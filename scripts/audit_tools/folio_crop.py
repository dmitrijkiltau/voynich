#!/usr/bin/env python3
"""
folio_crop.py — Detailprüfungs-Helfer für botanische Folio-Audits.

Zweck: reines Ausschneiden + Hochskalieren definierter Bildregionen, damit jede
morphologische Merkmalsachse (RADIX/FOLIA/FLOS_FRUCTUS/CAULIS) einzeln im Detail
geprüft werden kann. KEINE Formklassifikation, KEINE Artbestimmung — das Skript
trifft bewusst keine botanische Aussage, es macht nur sichtbar.

Typischer Ablauf (zweistufig):
  1) Übersicht mit Koordinatengitter:
       python3 folio_crop.py f33r --grid
     -> zeigt fraktionale Achsen (0.0-1.0); daran die Zielregion ablesen.
  2) Zielregion hochskaliert ausschneiden:
       python3 folio_crop.py f33r --box 0.05 0.70 0.55 1.00 --scale 4 --sharpen
     -> /tmp/crop_f33r_box.jpg

Regionen wahlweise als:
  --preset NAME     benannte Region (siehe --list-presets)
  --box x0 y0 x1 y1 fraktional 0.0-1.0 (robust gegen unterschiedliche Bildgrößen)
  --px x y w h      absolute Pixel

Bildauflösung: das Skript nimmt einen Pfad ODER eine Folio-ID und versucht,
die JPG im Projektverzeichnis aufzulösen (uneinheitliche Nullpolsterung wird
abgedeckt: f33r.jpg, f017v.jpg, ...). Zusätzlich werden Dateien mit
Hash-Präfix gefunden, wie sie beim Anhängen entstehen (<hash>-f075r.jpg).
Suchpfade: $VOYNICH_IMAGES, /mnt/project, ., Skriptordner, /mnt/user-data/uploads,
/mnt/user-data/attachments/*/ . Schlägt die Auflösung fehl, bricht das Skript mit
"[Fehler] Bild nicht gefunden" ab (kein stiller Ersatz) — dann den Pfad direkt übergeben.
"""
import argparse
import glob
import os
import re
import sys

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

_HERE = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIRS = [d for d in [os.environ.get("VOYNICH_IMAGES"), "/mnt/project", ".", _HERE,
                            "/mnt/user-data/uploads"] if d]
ATTACH_GLOB = "/mnt/user-data/attachments/*"

# Fraktionale Presets (x0, y0, x1, y1) in 0..1. Grobe Bänder nach typischer
# Merkmalslage im Herbal-Layout; via --pad erweiterbar, wenn ein Merkmal an
# der Bandgrenze sitzt.
PRESETS = {
    "full":         (0.00, 0.00, 1.00, 1.00),
    "top":          (0.00, 0.00, 1.00, 0.34),   # FLOS_FRUCTUS meist oben
    "middle":       (0.00, 0.33, 1.00, 0.67),   # FOLIA meist mittig
    "bottom":       (0.00, 0.66, 1.00, 1.00),   # RADIX meist unten
    "center":       (0.25, 0.25, 0.75, 0.75),
    "left":         (0.00, 0.00, 0.50, 1.00),
    "right":        (0.50, 0.00, 1.00, 1.00),
    "top-left":     (0.00, 0.00, 0.50, 0.50),
    "top-right":    (0.50, 0.00, 1.00, 0.50),
    "mid-left":     (0.00, 0.33, 0.50, 0.67),
    "mid-right":    (0.50, 0.33, 1.00, 0.67),
    "bottom-left":  (0.00, 0.66, 0.50, 1.00),
    "bottom-right": (0.50, 0.66, 1.00, 1.00),
}


def resolve_image(arg: str) -> str:
    """Pfad direkt akzeptieren oder Folio-ID zu einer JPG auflösen."""
    if os.path.isfile(arg):
        return arg
    m = re.fullmatch(r"f?0*(\d+)([rv])(\d*)", arg.lower())
    candidates = [arg, f"{arg}.jpg"]
    if m:
        num, side, sub = m.groups()
        n = int(num)
        for pat in (
            f"f{n:03d}{side}{sub}.jpg",
            f"f{n}{side}{sub}.jpg",
            f"f{n:03d}{side}.jpg",
            f"f{n}{side}.jpg",
            f"{n:03d}{side}.jpg",
        ):
            candidates.append(pat)
    for d in PROJECT_DIRS:
        for c in candidates:
            p = c if os.path.isabs(c) else os.path.join(d, c)
            if os.path.isfile(p):
                return p
    # Anhänge mit Hash-Präfix: /mnt/user-data/attachments/<id>/<hash>-f075r.jpg
    for d in sorted(glob.glob(ATTACH_GLOB)) + PROJECT_DIRS:
        for c in candidates:
            if os.path.isabs(c):
                continue
            hits = sorted(glob.glob(os.path.join(d, f"*-{c}")))
            if hits:
                return hits[0]
    sys.exit(f"[Fehler] Bild nicht gefunden fuer '{arg}'. Getestet: {candidates} "
             f"(auch mit Hash-Praefix in {ATTACH_GLOB}). Pfad direkt uebergeben oder $VOYNICH_IMAGES setzen.")


def draw_grid(im: Image.Image, step: float = 0.1) -> Image.Image:
    """Fraktionales Koordinatengitter (0..1) zur Regionsauswahl ueberlagern."""
    im = im.convert("RGB").copy()
    d = ImageDraw.Draw(im)
    w, h = im.size
    try:
        font = ImageFont.load_default()
    except Exception:
        font = None
    n = int(round(1.0 / step))
    for i in range(n + 1):
        f = i * step
        x = int(f * (w - 1))
        y = int(f * (h - 1))
        d.line([(x, 0), (x, h)], fill=(255, 0, 0), width=1)
        d.line([(0, y), (w, y)], fill=(255, 0, 0), width=1)
        label = f"{f:.1f}"
        d.text((min(x + 2, w - 20), 2), label, fill=(255, 0, 0), font=font)
        d.text((2, min(y + 2, h - 12)), label, fill=(255, 0, 0), font=font)
    return im


def clamp01(v: float) -> float:
    return max(0.0, min(1.0, v))


def main() -> None:
    ap = argparse.ArgumentParser(description="Folio-Crop/Zoom-Helfer (keine Klassifikation).")
    ap.add_argument("image", help="Folio-ID (z.B. f33r) oder Bildpfad")
    ap.add_argument("--preset", choices=sorted(PRESETS), help="benannte Region")
    ap.add_argument("--box", nargs=4, type=float, metavar=("X0", "Y0", "X1", "Y1"),
                    help="fraktionale Box 0..1")
    ap.add_argument("--px", nargs=4, type=int, metavar=("X", "Y", "W", "H"),
                    help="absolute Pixel-Box")
    ap.add_argument("--pad", type=float, default=0.0,
                    help="Preset/Box fraktional nach aussen erweitern (z.B. 0.05)")
    ap.add_argument("--scale", type=float, default=3.0, help="Skalierungsfaktor (LANCZOS)")
    ap.add_argument("--maxdim", type=int, default=2600, help="Obergrenze Kantenlaenge nach Skalierung")
    ap.add_argument("--sharpen", action="store_true", help="UnsharpMask fuer feine Tuschelinien")
    ap.add_argument("--contrast", type=float, default=1.0, help="Kontrastfaktor (1.0 = neutral)")
    ap.add_argument("--grid", action="store_true", help="Uebersicht mit Koordinatengitter statt Crop")
    ap.add_argument("--gridstep", type=float, default=0.1, help="Gitterabstand fraktional")
    ap.add_argument("--out", help="Ausgabepfad (Default /tmp/crop_<id>_<region>.jpg)")
    ap.add_argument("--list-presets", action="store_true", help="Presets ausgeben und beenden")
    args = ap.parse_args()

    if args.list_presets:
        for k in sorted(PRESETS):
            print(f"{k:14s} {PRESETS[k]}")
        return

    if os.environ.get("VOYNICH_BLIND") == "1" and not args.out and not args.list_presets:
        sys.exit("[Fehler] Blindlauf (VOYNICH_BLIND=1): --out mit einem Pfad im eigenen Ordner angeben.")

    path = resolve_image(args.image)
    im = Image.open(path)
    w, h = im.size
    stem = re.sub(r"\.\w+$", "", os.path.basename(path))

    # Gitter-Uebersichtsmodus
    if args.grid:
        out = args.out or f"/tmp/grid_{stem}.jpg"
        draw_grid(im, args.gridstep).save(out, quality=92)
        print(f"[grid] {path}  {w}x{h}px  ->  {out}")
        return

    # Region bestimmen -> absolute Pixel (x0,y0,x1,y1)
    if args.px:
        x, y, bw, bh = args.px
        box = (x, y, x + bw, y + bh)
        tag = "px"
    else:
        if args.box:
            fx0, fy0, fx1, fy1 = args.box
            tag = "box"
        else:
            fx0, fy0, fx1, fy1 = PRESETS[args.preset or "full"]
            tag = args.preset or "full"
        if args.pad:
            fx0, fy0 = fx0 - args.pad, fy0 - args.pad
            fx1, fy1 = fx1 + args.pad, fy1 + args.pad
        fx0, fy0, fx1, fy1 = map(clamp01, (fx0, fy0, fx1, fy1))
        box = (fx0 * w, fy0 * h, fx1 * w, fy1 * h)

    x0, y0, x1, y1 = (int(round(v)) for v in box)
    x0, x1 = sorted((max(0, x0), min(w, x1)))
    y0, y1 = sorted((max(0, y0), min(h, y1)))
    if x1 - x0 < 2 or y1 - y0 < 2:
        sys.exit("[Fehler] Region zu klein oder ausserhalb des Bildes.")

    crop = im.convert("RGB").crop((x0, y0, x1, y1))
    cw, ch = crop.size

    # Hochskalieren, aber Kantenlaenge deckeln
    scale = args.scale
    if max(cw, ch) * scale > args.maxdim:
        scale = args.maxdim / max(cw, ch)
    if scale != 1.0:
        crop = crop.resize((max(1, int(cw * scale)), max(1, int(ch * scale))), Image.LANCZOS)

    if args.contrast != 1.0:
        crop = ImageEnhance.Contrast(crop).enhance(args.contrast)
    if args.sharpen:
        crop = crop.filter(ImageFilter.UnsharpMask(radius=2, percent=150, threshold=3))

    out = args.out or f"/tmp/crop_{stem}_{tag}.jpg"
    crop.save(out, quality=92)
    print(f"[crop] {path}  src={w}x{h}  region_px=({x0},{y0},{x1},{y1})  "
          f"scale={scale:.2f}  out={crop.size[0]}x{crop.size[1]}  ->  {out}")


if __name__ == "__main__":
    main()
