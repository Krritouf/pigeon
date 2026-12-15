# Prompts pour les images de Casse-Cou

Les prompts sont en anglais : les générateurs les comprennent mieux. Les explications sont en
français.

## Comment s'en servir

**Procède par étapes.** L'étape 1 sert à choisir un style. Ne génère la suite qu'une fois ce
style choisi, sinon les images ne se ressembleront pas entre elles.

**Le bloc de style.** Une fois le style choisi, colle ce bloc à la fin de chaque prompt. C'est lui
qui garde toutes les images cohérentes. Le style retenu est un cartoon lisse et soigné (proche de la piste B), et le bloc
est déjà intégré aux prompts des étapes 2 à 6.

**Selon le générateur :**
- **Midjourney :** ajoute `--ar` (le format est indiqué pour chaque prompt) et `--style raw`. Dès
  que tu as une image de référence qui te plaît, garde le même style avec `--sref <lien de
  l'image>`, et le même personnage avec `--cref <lien du pigeon>` (ou `--oref` selon ta
  version).
- **ChatGPT, DALL·E ou GPT-image :** ils savent faire un fond transparent. Remplace « plain flat
  white background » par « transparent background ». Pour enchaîner, donne-lui l'image retenue en
  disant « same character, same style ».
- **Leonardo, Ideogram et les autres :** ça marche tel quel. Utilise la fonction de référence
  de style ou de personnage si elle existe.

**Fond uni.** Les images qui iront dans le jeu sont demandées sur un fond blanc uni, pour que je
puisse les détourer. Pas d'ombre au sol, pas de texte.

**Où les déposer.** Mets-les dans `design/art/brut/`, avec des noms parlants
(`style-A-1.png`, `pigeon-fiche-2.png`…). Garde aussi le prompt exact et le générateur utilisé
pour chacune : ça servira pour refaire ou retoucher une image, et pour la licence.

**Une contrainte :** le jeu se joue sur téléphone, donc tout doit rester lisible en petit. Il faut
des silhouettes franches, des contours épais et peu de petits détails.

---

## Étape 1 : choisir le style (3 directions à comparer)

*Étape terminée : le style C (papier découpé) avait été retenu, puis abandonné pour un cartoon
lisse, proche de la piste B. Elle a été faite avec le cascadeur, remplacé depuis par le pigeon.*

Le même sujet dans trois styles. Génère 2 ou 3 images pour chacun, puis on compare.

Le sujet : le cascadeur qui vient de se faire frapper par la batte, en plein vol au-dessus d'une
prairie de fête foraine.

### A. Cartoon « rubber-hose » des années 30, version moderne et colorée (celui de la fiche)

```
A cocky cartoon stuntman flying through the air after being whacked by a baseball bat, arms and
legs flailing like rubber hoses, eyes popping, mouth wide open in a funny scream. He wears a red
jumpsuit with a white chest stripe, a white open-face helmet with a gold star and a red stripe,
white cartoon gloves, dark boots. Sunny countryside with rolling green hills and a distant
funfair with a big wheel. 1930s rubber-hose animation style reinterpreted with a modern bright
palette, thick black ink outlines, flat colors with one soft shadow tone, bouncy squash and
stretch, slapstick energy, mobile game key art, no text
```
Format : `--ar 16:9`

### B. Dessin animé moderne, formes rondes et douces (dans l'esprit des jeux mobiles casual)

```
A cocky cartoon stuntman flying through the air after being whacked by a baseball bat, comically
stretched body, huge surprised eyes, mouth wide open screaming. Red jumpsuit with a white chest
stripe, white helmet with a gold star, white gloves, dark boots. Sunny countryside with soft
rolling hills and a distant colorful funfair. Modern casual mobile game art style, chunky rounded
shapes, big head small body proportions, clean thick outlines, smooth cel shading with soft
highlights, vibrant saturated colors, playful and friendly, no text
```
Format : `--ar 16:9`

### C. Papier découpé / collage, façon livre pour enfants

```
A cocky cartoon stuntman flying through the air after being whacked by a baseball bat, limbs
flailing, funny screaming face. Red jumpsuit with a white chest stripe, white helmet with a gold
star, white gloves. Sunny countryside with layered paper hills and a distant funfair with a big
wheel. Cut-paper collage style, visible paper textures and slightly rough cut edges, layered
flat shapes with subtle drop shadows between layers, warm sunny palette, whimsical children's
book illustration feel, no text
```
Format : `--ar 16:9`

Quand tu me montres les résultats, dis-moi aussi ce qui te plaît ou te déplaît dans chacun
(couleurs, proportions, expressions). On peut très bien mélanger deux directions.

---

## Étape 2 : le pigeon

**Le personnage :** le corps tout rond du Goinfre, avec l'attitude, la casquette et la chaîne du
Caïd (voir `design/art/esquisses-pigeon.svg`). Il remplace le cascadeur.

**Style retenu : cartoon lisse et soigné.** Le bloc de style est déjà intégré à tous les prompts
ci-dessous, tu peux les copier tels quels :

```
Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size.
```

**Ne joins pas les anciennes images du cascadeur ni les esquisses comme référence de style :** elles
ramèneraient le papier découpé.

**Le fond :** demande un fond transparent si ton générateur sait le faire (ChatGPT). Sinon, garde
le fond blanc. Évite le bleu clair, trop proche des plumes.

**L'ordre à suivre :** génère 2.1 jusqu'à ce que le pigeon te plaise, puis joins cette image comme
référence à tous les prompts suivants. Sans elle, il changera de tête à chaque image.

### 2.1 Fiche personnage (référence pour tout le reste)

```
Character turnaround sheet of an extremely fat, ball-shaped city pigeon with a tough-guy attitude: perfectly round blue-grey body, big pale grey belly, small head, thick neck with an iridescent green and purple collar of feathers, dark slate wings with two black bars, short fan tail, short coral-red legs, small dark beak with a white bump on top, big round eyes with orange rings, heavy angry eyebrows. He wears a bright red baseball cap backwards and a chunky gold chain with a gold star pendant. Three views: front view, side view facing right, three-quarter view. Full body, neutral standing pose, chest puffed out, smug grin, convinced he owns the town square. Funny and arrogant, not cute, not scary. He has wings, no arms and no human hands. Very simple round silhouette that could bounce like a ball. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white background, evenly spaced, no text, no ground shadow
```
Format : `--ar 16:9`

**À vérifier avant de la retenir :** le corps est vraiment rond, la casquette est à l'envers, il n'a
pas de mains, et les trois vues montrent le même pigeon.

### 2.2 Les expressions du visage

```
Expression sheet of the same fat pigeon's head and neck, with his backwards red cap and green and purple neck feathers, 9 expressions in a 3x3 grid: smug arrogant smirk, terrified scream with beak wide open, dizzy with spiral eyes, pain with clenched beak and one eye shut, ecstatic joy, groaning with a big bump pushing up the cap, sly wink, stupid blank stare with eyes pointing in different directions, knocked out with X eyes and tongue hanging out. Side view facing right for all, same size and same position in each cell. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white background, no text
```
Format : `--ar 1:1`

### 2.3 Les poses clés (vue de profil, tournée vers la droite)

À générer une par une, pour qu'elles soient grandes et nettes :

| Nom du fichier | Pose |
|---|---|
| `pigeon-attente` | `standing with chest puffed out and a bread crumb in his beak, looking down on everyone` |
| `pigeon-frappe` | `just hit from behind, body bent by the blow, eyes popping out, beak wide open, cap flying off, a few loose feathers` |
| `pigeon-vol-monte` | `shooting upward, round body stretched into an egg shape, wings pressed back, screaming with joy` |
| `pigeon-vol-descend` | `falling down, flapping his tiny wings in total panic, terrified face, legs kicking` |
| `pigeon-impact` | `squashed flat like a pancake against the ground on impact, eyes popping, stars around the head, feathers bursting out` |
| `pigeon-rebond` | `bouncing back up off the ground, body stretched vertically, dizzy face, small bandage on the cheek` |
| `pigeon-glisse` | `sliding on his big belly across the ground, beak first, legs in the air` |
| `pigeon-ko` | `lying on his back after landing, legs straight up, dizzy stars circling the head, cap over one eye, offended look` |
| `pigeon-plane` | `hanging under a small red and white striped parachute-glider, relieved smug smile` |
| `pigeon-confettis` | `boosted forward by a confetti cannon strapped to his back, confetti burst behind him, excited face` |

Gabarit à utiliser pour chaque pose :
```
The same fat round pigeon (blue-grey body, green and purple neck, backwards red cap, gold chain with a star), [POSE]. Side view facing right, full body, slapstick cartoon, no blood. He has wings, no arms and no human hands. Clear readable silhouette for a small phone screen. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white background, no text, no ground shadow
```
Format : `--ar 1:1`

### 2.4 Le pigeon en pièces détachées (pour l'animer)

C'est l'image la plus importante pour l'intégration : chaque morceau sera animé séparément
(écrasement, battements d'ailes, grimaces). Les générateurs ont souvent du mal avec ce genre de
demande, donc fais plusieurs essais.

```
Game sprite sheet of the same fat pigeon split into separate body parts for 2D skeletal animation, side view facing right, laid out flat and spaced apart, not overlapping: round body without head, wings or legs; bald head without cap, eyes or beak; green and purple neck collar; folded wing; spread wing; fan tail; one leg with foot; backwards red cap; gold chain with star pendant; closed beak; wide open beak; 4 alternative pairs of eyes (angry, terrified, spiral, X); 3 loose feathers. Each part complete, with rounded joint ends. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white background, no text, no shadows around the parts
```
Format : `--ar 1:1`

Si le résultat est inutilisable, pas grave : je peux découper les poses de l'étape 2.3, ou
redessiner les morceaux en vectoriel par-dessus.

---

## Étape 3 : les lanceurs

### 3.1 Le batteur et le golfeur (ceux qui frappent)

```
Side view facing right of a stocky cartoon baseball batter in a blue cap and striped shirt,
holding a wooden baseball bat over his shoulder, ready to swing, determined grin. Full body.
Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white background, no text, no ground shadow
```
```
Side view facing right of a thin cartoon golfer in a flat cap and a diamond-pattern sweater,
holding a long golf club in a backswing pose, focused face. Full body. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white
background, no text, no ground shadow
```
Format : `--ar 1:1`. Pour chacun, fais aussi la version « coup porté » (`follow-through pose
after the swing`).

### 3.2 Les lanceurs à acheter (la future échelle du marché)

Ce sont des pistes, on n'a pas encore fixé la liste. Un prompt par objet :

```
A [OBJET] as a game item icon, side view, chunky exaggerated proportions, readable at small
size. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white background, no text
```
Format : `--ar 1:1`. Pistes pour `[OBJET]` :
- `wooden baseball bat`
- `golf club`
- `shiny aluminium baseball bat with tape on the handle`
- `giant tennis racket`
- `huge funfair strength-tester mallet with a red head`
- `wooden medieval catapult`
- `wrecking ball on a crane`

---

## Étape 4 : le décor

Les couches de décor doivent pouvoir se répéter à l'horizontale (le pigeon va jusqu'à 5 km).
Les générateurs gèrent mal les raccords : je m'occuperai de les raccorder, ou je les dessinerai
en code d'après tes images.

### 4.1 Ambiance générale

```
Wide side-scrolling game background, sunny countryside with rolling green hills, a dirt road,
wooden fences, distant trees, fluffy clouds, a funfair with a big wheel and striped tents far on
the horizon. Pale blue sky. Layered for parallax: far hills desaturated, near grass bright
apple green. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size, softer and less saturated than the characters so they stand out. No
characters, no text
```
Format : `--ar 21:9`

### 4.2 Même décor en fin de journée (pour la fin du parcours)

Reprends le prompt 4.1 en remplaçant « Pale blue sky » par
`warm late-afternoon sky turning orange and pink, long soft shadows`.

### 4.3 L'arrivée : la fête foraine

```
Side view of a colorful funfair entrance: a big arch with light bulbs and an empty banner, a
Ferris wheel, striped circus tents, bunting flags, balloons. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white
background, no text, no characters
```
Format : `--ar 16:9`

### 4.4 Panneau de distance

```
A rustic wooden signpost with a blank rectangular board, side view, cartoon. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat
white background, no text
```
Format : `--ar 1:1`

---

## Étape 5 : les objets au sol

Un prompt par objet, avec le gabarit :
```
A cartoon [OBJET] as a 2D game object, side view, chunky and readable at small size. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size.
Plain flat white background, no text, no ground shadow
```
Format : `--ar 1:1`

| Objet | `[OBJET]` |
|---|---|
| Trampoline | `round trampoline with a red and white striped frame and blue mat` |
| Ressort | `giant metal coil spring with a red pad on top` |
| Ventilateur | `big industrial floor fan pointing upward, with wind swirls` |
| Boue | `wide puddle of brown mud with bubbles, seen from the side, very flat` |
| Botte de foin | `round hay bale with loose straw` |
| Pièce | `shiny gold coin with a star, slightly tilted` |

---

## Étape 6 : les icônes du marché

```
Set of 6 game shop icons in a row, same size, each on a round badge: a muscular flexed arm, a
confetti blaster gun, a helmet with a spring on top, a red superhero-style cape, a horseshoe
magnet attracting coins, a small striped parachute-glider. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white background,
no text
```
Format : `--ar 3:1`

---

## Ensuite

Style cartoon lisse choisi. Commence par la fiche personnage (2.1) et montre-la-moi avant d'enchaîner : c'est
elle qui servira de référence pour tout le reste. Dépose les images dans `design/art/brut/` et
je m'occupe du détourage, du découpage et de l'animation.
