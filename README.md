# Put@#$ de pigeon

Un gros pigeon arrogant, casquette à l'envers et chaîne en or, se fait expédier à coups de batte,
de sac à main ou de boule de démolition. Il rebondit, il gémit, il rapporte des sous, et on lui
achète des gadgets pour qu'il aille toujours plus loin. Objectif : la fête foraine, à 5 km.

## Où en est le jeu

**Il n'y a pour l'instant qu'un prototype**, dans `prototype/`. Il a été construit en une
séance le 2026-11-26 pour vérifier que la boucle « lancer, gagner un peu, acheter, relancer
plus loin » est amusante. Verdict après une partie : « c'est sympa ».

Il ne sert que de référence. La suite va beaucoup plus loin, côté graphismes comme côté
gameplay, et repart de zéro sur une vraie base de projet : Vite + TypeScript, des tests, puis
Android. Le code du prototype n'y sera pas recopié tel quel.

| Fichier | Contenu |
|---------|---------|
| `design/game-brief.md` | La fiche du jeu : le pitch, la boucle, les fonctionnalités, ce qui est hors périmètre |
| `prototype/index.html` | Le prototype jouable : ouvrir le fichier dans un navigateur, sans serveur |
| `prototype/config.js` | Toutes les valeurs de réglage du prototype (physique, lanceurs, prix, objets) |
| `prototype/evidence/` | Les captures et les vérifications faites au moment de la construction |

## Le vrai projet (Vite + TypeScript)

```sh
npm install
npm run dev        # serveur de dev avec rechargement à chaud
npm test           # tests (Vitest)
npm run typecheck  # vérification des types
npm run build      # version de production dans dist/
```

`?fresh=1` dans l'adresse ignore la sauvegarde.

**En ligne :** chaque push sur `main` teste, construit et publie le jeu sur
https://krritouf.github.io/daredevil/ (`.github/workflows/pages.yml`). Il faut l'activer une fois :
Settings > Pages > Source : « GitHub Actions ».

| Dossier | Rôle |
|---------|------|
| `src/core/` | La logique du jeu, sans DOM, sans dessin, sans son : réglages, lanceurs, physique, déroulé d'un essai, argent, marché, sauvegarde. Tout est testé. |
| `src/engine/` | Ce qui touche au navigateur : boucle à pas fixe, clavier et tactile, stockage. |
| `src/render/` | Le dessin sur Canvas 2D : écran 1280×720 mis à l'échelle, caméra, décor, pigeon, interface. |
| `src/main.ts` | Relie le tout : les entrées vont au cœur, les événements d'un essai deviennent des effets. |
| `tests/` | Les tests Vitest. |

Les réglages de départ (`src/core/tuning.ts`) reprennent ceux du prototype. Le cœur ne connaît pas
le navigateur, ce qui doit faciliter le passage à Android (Capacitor par exemple) : seuls
`engine/` et `render/` seraient concernés.

**Le lancer (pensé pour le tactile) :** le joueur pose le doigt, la barre de force se met à monter
et descendre ; il vise en déplaçant le doigt (la flèche part du pigeon et pointe vers le
doigt, entre 10° et 75°) ; en relâchant, le coup part avec la force où se trouve la barre. Une
touche trop brève ne lance rien. Sur ordinateur : la souris fait pareil, ou Espace maintenu avec
les flèches haut et bas pour viser. Le canon du prototype est retiré.

**Les lanceurs :** batteur, golfeur, mamie, joueuse de tennis, hercule, catapulte et grue, du moins
fort au plus fort. Sur l'écran de visée, le bandeau du bas permet de les choisir et de les acheter
(ou les touches 1 à 7) : un premier toucher montre le lanceur, un second l'achète. Puissances et prix sont dans `src/core/tuning.ts`.
Chacun a sa particularité (tir plus haut, zone PARFAIT plus large…), décrite dans `src/core/catalog.ts`.

**Les gadgets :** le bouton « Gadgets » (ou M), avant un lancer ou à la fin d'un essai, ouvre l'écran
d'achat. Les touches 1 à 6 achètent, M ou Échap relance.

**Au sol et en l'air :** le trampoline, le ressort et le ventilateur relancent le pigeon, la boue et
la botte de foin le freinent. Les pièces se ramassent en vol, de plus loin avec l'aimant. Au lancer, d'autres
sont semées le long de la trajectoire prévue, jusqu'en altitude. Leur place
change à chaque essai (`src/core/world.ts`).

**Les sons :** tous fabriqués par le navigateur (`src/engine/audio.ts`), sans fichier. Le bouton
haut-parleur en bas à droite (ou S) les coupe, et le choix est gardé.

**Déjà en place :** les sept lanceurs, l'écran des gadgets, le vol, les rebonds, les objets au sol, les pièces, les sons, les tirs de confettis, le
planeur, la fin d'essai avec gains et sauvegarde. Le pigeon, les lanceurs, les objets et les décors ont leurs images, dans `src/assets/` ;
`python design/art/detourer.py` (avec Pillow) les refait à partir des originaux de
`design/art/brut/`.

**L'écran titre :** une touche, Espace ou Entrée lance la partie. Le bouton aux quatre
coins (ou F, à tout moment) met en plein écran ; il est caché là où le navigateur ne le permet pas (iPhone). Le jeu s'appelait « Casse-Cou » :
le dossier, le prototype et les clés de sauvegarde gardent ce nom.

## Le prototype en bref

- **Lanceurs :** la batte se joue au timing. Le club de golf (débloqué à 300 m) et le canon
  (débloqué à 1 000 m) se jouent en deux temps : l'angle, puis la puissance.
- **En vol :** Espace ou tap à droite pour un tir de confettis, Flèche haut ou maintenir à
  gauche pour planer.
- **Au sol :** le trampoline, le ressort et le ventilateur aident, la boue et la botte de foin
  freinent.
- **Argent :** chaque essai en rapporte selon la distance, avec en plus les pièces ramassées
  et un bonus de record.
- **Marché :** six améliorations à 8 niveaux (Gros bras, Fusil à confettis, Casque à ressort,
  Cape, Aimant à pièces, Parachute-planeur).
- **Sauvegarde :** la progression est gardée dans le navigateur. N sur l'écran titre repart de
  zéro, et `?fresh=1` dans l'adresse ignore la sauvegarde.
