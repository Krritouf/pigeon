"""Détoure les poses du pigeon (fond blanc) et les réduit pour le jeu.

Usage : python design/art/detourer.py   (demande Pillow)
Toutes les poses gardent la même échelle : src/render/pigeon.ts compte dessus.
"""
from collections import deque
from pathlib import Path
from PIL import Image, ImageFilter

ICI = Path(__file__).parent
SORTIE = ICI.parent.parent / "src" / "assets"
# Pour chaque pose, un point dans chaque poche de fond enfermée par le dessin (pixels de l'original).
POSES = {"attente": [], "frappe": [], "vol-monte": [], "vol-descend": [(508, 333)], "impact": [(163, 823), (175, 728), (1315, 655)]}
ECHELLE = 0.3
BLANC = 225  # au-dessus, un pixel relié au bord est du fond
PART_MIN = 0.05  # un morceau isolé plus petit que cette part du corps est jeté (traits, plumes, étoiles)


def region(ok, vu, depart, w, h):
    """Pixels reliés aux points de départ pour lesquels ok est vrai."""
    file, out = deque(), []
    for i in depart:
        if ok[i] and not vu[i]:
            vu[i] = 1
            file.append(i)
    while file:
        i = file.popleft()
        out.append(i)
        x = i % w
        for j, dedans in ((i - 1, x > 0), (i + 1, x < w - 1), (i - w, i >= w), (i + w, i < w * (h - 1))):
            if dedans and ok[j] and not vu[j]:
                vu[j] = 1
                file.append(j)
    return out


def detourer(source, poches):
    img = Image.open(source).convert("RGB")
    w, h = img.size
    n = w * h
    clair = bytes(r >= BLANC and v >= BLANC and b >= BLANC for r, v, b in zip(*(c.tobytes() for c in img.split())))
    fond = bytearray(n)
    bord = [*range(w), *range(n - w, n), *range(0, n, w), *range(w - 1, n, w)]
    poches = [y * w + x for x, y in poches]
    assert all(clair[i] for i in poches), f"{source.name} : une poche n'est pas sur du blanc"
    region(clair, fond, bord + poches, w, h)
    plein = bytes(1 - f for f in fond)
    vu = bytearray(n)
    morceaux = [region(plein, vu, [i], w, h) for i in range(n) if plein[i] and not vu[i]]
    morceaux.sort(key=len, reverse=True)
    alpha = bytearray(n)
    for m in morceaux:
        if len(m) < PART_MIN * len(morceaux[0]):
            break
        for i in m:
            alpha[i] = 255
    # Un pixel de moins tout autour, pour ne pas garder de liseré blanc.
    img.putalpha(Image.frombytes("L", (w, h), bytes(alpha)).filter(ImageFilter.MinFilter(3)))
    return img.resize((round(w * ECHELLE), round(h * ECHELLE)), Image.LANCZOS)


if __name__ == "__main__":
    SORTIE.mkdir(exist_ok=True)
    for pose, poches in POSES.items():
        print(pose)
        detourer(ICI / "brut" / f"pigeon-{pose}.png", poches).save(SORTIE / f"pigeon-{pose}.webp", quality=90)
