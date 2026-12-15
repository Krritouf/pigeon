"""Détoure les images à fond blanc, prépare les décors, et les réduit pour le jeu.

Usage : python design/art/detourer.py   (demande Pillow)
Les tailles et les cadrages comptent : src/render/pigeon.ts et src/render/launchers.ts s'appuient dessus.
"""
from collections import deque
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ICI = Path(__file__).parent
SORTIE = ICI.parent.parent / "src" / "assets"
# Pour chaque pose :
# - un facteur de taille, car le générateur n'a pas dessiné le pigeon à la même taille partout ;
# - la taille minimale d'un morceau isolé, en part du corps : en dessous, il est jeté (traits, étoiles) ;
# - les poches de fond enfermées par le dessin, en pixels de l'original : un point dedans (x, y),
#   ou un cadre (x1, y1, x2, y2) dont toutes les poches entières sont vidées.
POSES = {
    "attente": (1, 0.05, []),
    "frappe": (1, 0.05, []),
    "vol-monte": (1, 0.05, []),
    "vol-descend": (1, 0.05, [(508, 333)]),
    "impact": (1, 0.05, [(163, 823), (175, 728), (1315, 655)]),
    "rebond": (1, 0.05, []),
    "glisse": (0.87, 0.02, []),
    "ko": (0.87, 0.05, []),
    "plane": (1.2, 0.05, [(438, 612), (907, 521), (833, 503), (325, 533), (257, 556), (173, 565),
                          (162, 435), (813, 677), (295, 731), (795, 776)]),
    "confettis": (0.95, 0.0005, []),  # on garde les confettis
}
# Une image par lanceur, avec ses deux poses côte à côte : prêt à frapper, puis coup porté.
LANCEURS = {
    "batteur": ("bat", 0.5, []),
    "golfeur": ("golf", 0.5, [(406, 85), (250, 228), (1556, 110), (1646, 163), (1509, 288)]),
    "mamie": ("granny", 0.44, [(216, 257), (232, 394), (1713, 448)]),
    "tennis": ("tennis", 0.5, [(30, 28, 285, 345), (1685, 22, 1965, 300), (315, 376), (350, 460, 425, 530),
                               (600, 225, 655, 310), (1445, 90, 1490, 180)]),
    # hercule.png retouché : dans la pose de gauche, la tête du maillet était dans le sens du manche.
    "hercule-corrige": ("strongman", 0.54, [(260, 392)]),
    "catapulte": ("catapult", 0.72, [(1496, 436), (699, 556), (1644, 551)]),
    "grue": ("crane", 0.68, [(240, 138), (383, 263), (387, 383), (1581, 211), (1506, 275), (1743, 229),
                             (1791, 312), (1812, 369)]),
}
# Décor : fichier, nom dans le jeu, facteur de taille, taille minimale des morceaux, poches.
OBJETS = [
    ("arrivee", "arrivee", 1, 0.02, [(30, 30, 840, 580), (1365, 190, 1620, 480), (1940, 300, 2110, 560)]),
    ("Panneau de distance", "panneau", 0.22, 0.02, []),
    ("trampoline", "objet-trampoline", 0.22, 0.02, []),
    ("ressort", "objet-spring", 0.16, 0.02, [(577, 500), (746, 637), (785, 795), (653, 977)]),
    # on garde le vent du ventilateur et les éclaboussures de la boue
    ("ventilateur", "objet-fan", 0.2, 0.005, [(767, 1053), (320, 1050), (502, 1086)]),
    ("boue", "objet-mud", 0.24, 0.002, []),
    ("paille", "objet-hay", 0.18, 0.02, []),
    ("piece", "objet-piece", 0.08, 0.02, []),
    # L'interface : draw.ts place ces images avec les coordonnées des originaux.
    ("fleche", "ui-fleche", 0.28, 0.02, []),
    ("drapeau", "ui-drapeau", 0.36, 0.02, []),
    ("force", "ui-force", 0.42, 0.02, [(220, 160, 255, 260), (470, 160, 505, 260)]),
    ("panneau-fin", "ui-panneau", 0.8, 0.02, []),
    ("carte", "ui-carte", 0.46, 0.02, []),
    ("bouton", "ui-bouton", 0.28, 0.02, []),
    ("logo", "ui-logo", 0.7, 0.02, []),
]
# Les six médaillons de la planche d'icônes, de gauche à droite.
ICONES = ["power", "gun", "helmet", "cape", "magnet", "glider"]
ECHELLE = 0.3
BLANC = 225  # au-dessus, un pixel relié au bord est du fond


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


def vider_cadre(clair, fond, cadre, w, h):
    """Vide les poches entièrement comprises dans le cadre."""
    x1, y1, x2, y2 = cadre
    vu = bytearray(fond)
    for i in (y * w + x for y in range(y1, y2) for x in range(x1, x2)):
        if clair[i] and not vu[i]:
            poche = region(clair, vu, [i], w, h)
            if all(x1 <= j % w < x2 and y1 <= j // w < y2 for j in poche):
                for j in poche:
                    fond[j] = 1


def detourer(source, part_min, poches):
    """Renvoie l'image détourée et ses morceaux, du plus grand au plus petit."""
    img = Image.open(source).convert("RGB")
    w, h = img.size
    n = w * h
    clair = bytes(r >= BLANC and v >= BLANC and b >= BLANC for r, v, b in zip(*(c.tobytes() for c in img.split())))
    fond = bytearray(n)
    bord = [*range(w), *range(n - w, n), *range(0, n, w), *range(w - 1, n, w)]
    points = [p[1] * w + p[0] for p in poches if len(p) == 2]
    assert all(clair[i] for i in points), f"{source.name} : une poche n'est pas sur du blanc"
    region(clair, fond, bord + points, w, h)
    for p in poches:
        if len(p) == 4:
            vider_cadre(clair, fond, p, w, h)
    plein = bytes(1 - f for f in fond)
    vu = bytearray(n)
    morceaux = [region(plein, vu, [i], w, h) for i in range(n) if plein[i] and not vu[i]]
    morceaux.sort(key=len, reverse=True)
    morceaux = [m for m in morceaux if len(m) >= part_min * len(morceaux[0])]
    return img, morceaux


def decouper(img, morceaux):
    """L'image avec seulement ces morceaux, le reste transparent."""
    alpha = bytearray(img.width * img.height)
    for m in morceaux:
        for i in m:
            alpha[i] = 255
    # Un pixel de moins tout autour, pour ne pas garder de liseré blanc.
    out = img.copy()
    out.putalpha(Image.frombytes("L", img.size, bytes(alpha)).filter(ImageFilter.MinFilter(3)))
    return out


def enregistrer(img, facteur, nom):
    print(nom)
    taille = (round(img.width * facteur), round(img.height * facteur))
    img.resize(taille, Image.LANCZOS).save(SORTIE / f"{nom}.webp", quality=90)


def teinter(img, mesure, paliers, garder=None):
    """Recolore : la mesure (0 à 255) de chaque pixel choisit sa couleur entre les paliers."""
    def couleur(v):
        for (a, ca), (b, cb) in zip(paliers, paliers[1:]):
            if v <= b:
                t = max(0, (v - a) / (b - a))
                return tuple(round(x + (y - x) * t) for x, y in zip(ca, cb))
        return paliers[-1][1]
    table = [couleur(v) for v in range(256)]
    out = Image.merge("RGB", [mesure.point([c[i] for c in table]) for i in range(3)])
    if garder:
        out = Image.composite(out, img.convert("RGB"), garder)
    out.putalpha(img.getchannel("A"))
    return out


def variantes():
    """La flèche vide, et les boutons rouge et gris, à partir des images déjà détourées."""
    fleche = Image.open(SORTIE / "ui-fleche.webp").convert("RGBA")
    r, v, _, _ = fleche.split()
    enregistrer(teinter(fleche, Image.blend(r, v, 0.3), [
        (100, (74, 24, 8)), (150, (176, 158, 138)), (184, (206, 190, 168)), (241, (240, 228, 205)), (255, (255, 255, 255)),
    ]), 1, "ui-fleche-vide")

    bouton = Image.open(SORTIE / "ui-bouton.webp").convert("RGBA")
    w, h = bouton.size
    gris = bouton.convert("L")
    # L'intérieur seulement : ce qui est relié au centre sans franchir le contour sombre.
    dedans = region(bytes(v > 75 for v in gris.tobytes()), bytearray(w * h), [h // 2 * w + w // 2], w, h)
    masque = bytearray(w * h)
    for i in dedans:
        masque[i] = 255
    masque = Image.frombytes("L", (w, h), bytes(masque))
    sombre = (74, 24, 8)
    enregistrer(teinter(bouton, gris, [
        (40, sombre), (150, (178, 18, 40)), (205, (232, 44, 62)), (250, (255, 225, 220)),
    ], masque), 1, "ui-bouton-rouge")
    enregistrer(teinter(bouton, gris, [
        (40, sombre), (150, (142, 134, 156)), (205, (185, 179, 196)), (250, (240, 238, 245)),
    ], masque), 1, "ui-bouton-gris")


def icones():
    """Découpe la planche en médaillons ronds (ils se touchent, donc on les sépare par leur cercle)."""
    img = Image.open(ICI / "brut" / "Icônes du marché.png").convert("RGB")
    noir = img.convert("L").point(lambda v: 255 if v < BLANC - 25 else 0)
    x1, y1, x2, y2 = noir.getbbox()
    d = y2 - y1
    for i, id in enumerate(ICONES):
        x = round(x1 + i * (x2 - x1 - d) / (len(ICONES) - 1))
        rond = Image.new("L", (d, d), 0)
        ImageDraw.Draw(rond).ellipse((2, 2, d - 3, d - 3), fill=255)
        vue = img.crop((x, y1, x + d, y2))
        vue.putalpha(rond)
        enregistrer(vue, 220 / d, f"icone-{id}")


if __name__ == "__main__":
    SORTIE.mkdir(exist_ok=True)
    for fichier, (id, *_) in LANCEURS.items():
        # Les décors gardent leur fond : ils sont seulement compressés.
        decor = ICI / "brut" / f"decor-{fichier.removesuffix('-corrige')}.png"
        Image.open(decor).convert("RGB").save(SORTIE / f"decor-{id}.webp", quality=85)
        print(f"decor-{id}")
    for fichier, nom, facteur, part_min, poches in OBJETS:
        img, morceaux = detourer(ICI / "brut" / f"{fichier}.png", part_min, poches)
        vue = decouper(img, morceaux)
        enregistrer(vue.crop(vue.getchannel("A").getbbox()), facteur, nom)
    variantes()
    icones()
    for pose, (facteur, part_min, poches) in POSES.items():
        img, morceaux = detourer(ICI / "brut" / f"pigeon-{pose}.png", part_min, poches)
        enregistrer(decouper(img, morceaux), ECHELLE * facteur, f"pigeon-{pose}")
    for fichier, (id, facteur, poches) in LANCEURS.items():
        img, morceaux = detourer(ICI / "brut" / f"{fichier}.png", 0.02, poches)
        w = img.width
        gauche = [m for m in morceaux if sum(i % w for i in m) / len(m) < w / 2]
        droite = [m for m in morceaux if m not in gauche]
        for pose, part in (("pret", gauche), ("coup", droite)):
            vue = decouper(img, part)
            enregistrer(vue.crop(vue.getchannel("A").getbbox()), facteur, f"lanceur-{id}-{pose}")
