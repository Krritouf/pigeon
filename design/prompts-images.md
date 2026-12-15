# Prompts pour les images de Put@#$ de pigeon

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

**L'idée :** chacun a une bonne raison d'en vouloir au pigeon. Ils sont rangés du moins fort au plus
fort, pour l'échelle du marché (ordre provisoire).

**Une seule image par lanceur, avec deux poses côte à côte :** « prêt à frapper » et « coup porté ».
Le personnage reste ainsi le même d'une pose à l'autre, et ça consomme moins de crédits. Je sépare
les deux poses et je fais l'animation entre elles.

**Joins la fiche du pigeon (2.1) comme référence de style** à chaque prompt : c'est elle qui garde
la cohérence.

**À vérifier avant de garder une image :** les deux poses ont la même taille et ne se touchent pas,
le coup part **vers la droite** et **bas** (le pigeon est posé au sol), et aucun pigeon n'est dessiné.

Format de toutes les images : `--ar 16:9`. Dépose-les dans `design/art/brut/`.

### 3.1 Le batteur (`batteur.png`)

```
Use the attached pigeon image only as a style reference: same outlines, shading and color quality. Do not draw any pigeon. Game sprite sheet with exactly two full-body poses of the same character, side by side with a wide empty gap, same size, same ground level, both in side view facing right. The character is a stocky, short-tempered baseball batter, blue cap and blue striped shirt with a splat of pigeon droppings on the shoulder, big moustache. Left pose: holding a wooden baseball bat raised behind him, ready for a low swing, glaring. Right pose: bat swung low all the way through to the right, body twisted, triumphant grin. Chunky exaggerated proportions, big head, expressive face, slapstick comedy. The whole character and equipment are fully visible, nothing cropped. No motion lines, no impact effects. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white background, no text, no logo, no ground shadow
```

### 3.2 Le golfeur (`golfeur.png`)

```
Use the attached pigeon image only as a style reference: same outlines, shading and color quality. Do not draw any pigeon. Game sprite sheet with exactly two full-body poses of the same character, side by side with a wide empty gap, same size, same ground level, both in side view facing right. The character is a tall, thin, snobbish golfer, flat cap, green diamond-pattern sweater vest, beige plus-fours trousers and long argyle socks. Left pose: golf club raised high behind him in full backswing, one eye closed, tongue out in concentration. Right pose: full golf follow-through, club over the far shoulder, looking far away to the right with a hand above his eyes. Chunky exaggerated proportions, big head, expressive face, slapstick comedy. The whole character and equipment are fully visible, nothing cropped. No motion lines, no impact effects. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white background, no text, no logo, no ground shadow
```

### 3.3 La mamie (`mamie.png`)

```
Use the attached pigeon image only as a style reference: same outlines, shading and color quality. Do not draw any pigeon. Game sprite sheet with exactly two full-body poses of the same character, side by side with a wide empty gap, same size, same ground level, both in side view facing right. The character is a tiny, furious old lady, grey bun, round glasses, pink floral dress, purple shawl and slippers. Left pose: winding up a huge heavy brown handbag behind her with both hands, teeth clenched. Right pose: handbag swung through to the right at arm's length, spun by its weight, one slipper flying off, delighted. Chunky exaggerated proportions, big head, expressive face, slapstick comedy. The whole character and equipment are fully visible, nothing cropped. No motion lines, no impact effects. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white background, no text, no logo, no ground shadow
```

### 3.4 La joueuse de tennis (`tennis.png`)

```
Use the attached pigeon image only as a style reference: same outlines, shading and color quality. Do not draw any pigeon. Game sprite sheet with exactly two full-body poses of the same character, side by side with a wide empty gap, same size, same ground level, both in side view facing right. The character is an athletic, fiercely competitive tennis player, orange headband, big curly ponytail, turquoise sports dress and wristbands. Left pose: holding a comically giant tennis racket far behind her, knees bent, ready for a low forehand. Right pose: racket swung up through to the right in a powerful forehand, on tiptoe, shouting with victory. Chunky exaggerated proportions, big head, expressive face, slapstick comedy. The whole character and equipment are fully visible, nothing cropped. No motion lines, no impact effects. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white background, no text, no logo, no ground shadow
```

### 3.5 L'hercule de foire (`hercule.png`)

```
Use the attached pigeon image only as a style reference: same outlines, shading and color quality. Do not draw any pigeon. Game sprite sheet with exactly two full-body poses of the same character, side by side with a wide empty gap, same size, same ground level, both in side view facing right. The character is a huge funfair strongman, tiny legs and enormous arms, curled black moustache, bald head, red and yellow striped leotard, leather belt. Left pose: a giant wooden mallet with a red head raised behind him, muscles bulging, face red with effort. Right pose: giant mallet swung low through to the right like a croquet stroke, proud smile, flexing one arm. Chunky exaggerated proportions, big head, expressive face, slapstick comedy. The whole character and equipment are fully visible, nothing cropped. No motion lines, no impact effects. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white background, no text, no logo, no ground shadow
```

### 3.6 La catapulte (`catapulte.png`)

```
Use the attached pigeon image only as a style reference: same outlines, shading and color quality. Do not draw any pigeon. Game sprite sheet with exactly two full-body poses of the same character, side by side with a wide empty gap, same size, same ground level, both in side view facing right. The character is a small wooden medieval catapult on wheels, operated by a goofy little knight in oversized dented armour. Left pose: throwing arm pulled down low to the left with an empty bucket, rope tight, knight holding the release lever. Right pose: throwing arm snapped up and forward to the right, rope loose, catapult bouncing on its wheels, knight cheering. Chunky exaggerated proportions, big head, expressive face, slapstick comedy. The whole character and equipment are fully visible, nothing cropped. No motion lines, no impact effects. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white background, no text, no logo, no ground shadow
```

### 3.7 La grue (`grue.png`)

```
Use the attached pigeon image only as a style reference: same outlines, shading and color quality. Do not draw any pigeon. Game sprite sheet with exactly two full-body poses of the same character, side by side with a wide empty gap, same size, same ground level, both in side view facing right. The character is a small chunky yellow demolition crane on tracks, with a grumpy construction worker in an orange hard hat in the cabin. Left pose: big black wrecking ball pulled back to the left on its chain, worker grinning wickedly. Right pose: big black wrecking ball swung forward low to the right on its chain, crane tipping forward, worker laughing. Chunky exaggerated proportions, big head, expressive face, slapstick comedy. The whole character and equipment are fully visible, nothing cropped. No motion lines, no impact effects. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white background, no text, no logo, no ground shadow
```

---

## Étape 4 : les décors

**L'idée :** un décor par lanceur, qui reste le même pendant tout l'essai.

**Une seule image par décor.** Le pigeon va jusqu'à 5 km, donc l'image est répétée : je la retourne en
miroir une fois sur deux, et les bords se raccordent tout seuls. C'est pour ça qu'il ne faut
**aucun texte ni chiffre** dans l'image (ils apparaîtraient à l'envers). Le sol sur lequel le pigeon
rebondit est dessiné par le jeu, dans une couleur assortie. Le soir qui tombe avec la distance est
aussi fait par le jeu : pas besoin d'une deuxième version.

**Joins la fiche du pigeon (2.1) comme référence de style.**

**À vérifier avant de garder une image :** la moitié haute est surtout du ciel (c'est là que le pigeon
vole), les couleurs sont plus douces que celles du pigeon, l'horizon est bien horizontal, et il n'y
a ni personnage au premier plan, ni texte, ni soleil (le jeu dessine le sien).

Format de toutes les images : `--ar 21:9` (ou le plus large possible). Dépose-les dans
`design/art/brut/`.

### 4.1 Le stade de baseball (`decor-batteur.png`)

```
Use the attached pigeon image only as a style reference: same outlines, shading and color quality. Do not draw any pigeon. Wide panoramic background for a 2D side-scrolling mobile game, straight side view, flat horizontal ground: a baseball stadium seen from the field: long curved grandstands filled with a soft blurry crowd of simple colored dots, tall floodlight towers, low blue outfield fence, colorful pennants. Clear sunny blue sky. All scenery stays in the lower half of the image, the upper half is open sky with a few soft clouds. A thin plain strip of mown bright green grass runs along the whole bottom edge. Scenery evenly spread from left to right, nothing important cut by the left and right edges. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Softer, lighter and less saturated than the characters, with thinner outlines, so that the characters stand out. No characters in the foreground, no text, no letters, no numbers, no logos, no sun
```

### 4.2 Le terrain de golf (`decor-golfeur.png`)

```
Use the attached pigeon image only as a style reference: same outlines, shading and color quality. Do not draw any pigeon. Wide panoramic background for a 2D side-scrolling mobile game, straight side view, flat horizontal ground: a posh golf course: gentle rolling fairways, a few pale sand bunkers, a small pond, flags on distant greens, round trees, an elegant clubhouse far away. Fresh morning sky, pale blue. All scenery stays in the lower half of the image, the upper half is open sky with a few soft clouds. A thin plain strip of short bright green fairway grass runs along the whole bottom edge. Scenery evenly spread from left to right, nothing important cut by the left and right edges. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Softer, lighter and less saturated than the characters, with thinner outlines, so that the characters stand out. No characters in the foreground, no text, no letters, no numbers, no logos, no sun
```

### 4.3 La ville (`decor-mamie.png`)

```
Use the attached pigeon image only as a style reference: same outlines, shading and color quality. Do not draw any pigeon. Wide panoramic background for a 2D side-scrolling mobile game, straight side view, flat horizontal ground: a charming old town: a row of colorful houses with shutters and flower boxes, a bakery with a striped awning and no lettering, street lamps, park benches, small trees, church tower and rooftops behind. Soft warm blue sky. All scenery stays in the lower half of the image, the upper half is open sky with a few soft clouds. A thin plain strip of pale grey paving stones runs along the whole bottom edge. Scenery evenly spread from left to right, nothing important cut by the left and right edges. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Softer, lighter and less saturated than the characters, with thinner outlines, so that the characters stand out. No characters in the foreground, no text, no letters, no numbers, no logos, no sun
```

### 4.4 Les courts de tennis (`decor-tennis.png`)

```
Use the attached pigeon image only as a style reference: same outlines, shading and color quality. Do not draw any pigeon. Wide panoramic background for a 2D side-scrolling mobile game, straight side view, flat horizontal ground: a tennis club: a row of orange clay courts behind low green fences, nets, umpire chairs, small spectator stands with parasols, cypress trees and a clubhouse behind. Bright summer sky, turquoise blue. All scenery stays in the lower half of the image, the upper half is open sky with a few soft clouds. A thin plain strip of orange clay runs along the whole bottom edge. Scenery evenly spread from left to right, nothing important cut by the left and right edges. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Softer, lighter and less saturated than the characters, with thinner outlines, so that the characters stand out. No characters in the foreground, no text, no letters, no numbers, no logos, no sun
```

### 4.5 Le cirque ambulant (`decor-hercule.png`)

```
Use the attached pigeon image only as a style reference: same outlines, shading and color quality. Do not draw any pigeon. Wide panoramic background for a 2D side-scrolling mobile game, straight side view, flat horizontal ground: a travelling circus camp: red and yellow striped big top, smaller tents, colorful wooden caravans, strings of light bulbs, bunting, a strength-tester tower. Cheerful light blue sky with a touch of pink. All scenery stays in the lower half of the image, the upper half is open sky with a few soft clouds. A thin plain strip of trampled light green grass runs along the whole bottom edge. Scenery evenly spread from left to right, nothing important cut by the left and right edges. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Softer, lighter and less saturated than the characters, with thinner outlines, so that the characters stand out. No characters in the foreground, no text, no letters, no numbers, no logos, no sun
```

### 4.6 Le château fort (`decor-catapulte.png`)

```
Use the attached pigeon image only as a style reference: same outlines, shading and color quality. Do not draw any pigeon. Wide panoramic background for a 2D side-scrolling mobile game, straight side view, flat horizontal ground: a medieval landscape: a big stone castle with towers and banners on a hill, wooden palisades, tents of a knights' camp, windmill, dark green forest behind. Pale blue sky with big clouds. All scenery stays in the lower half of the image, the upper half is open sky with a few soft clouds. A thin plain strip of wild green meadow grass runs along the whole bottom edge. Scenery evenly spread from left to right, nothing important cut by the left and right edges. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Softer, lighter and less saturated than the characters, with thinner outlines, so that the characters stand out. No characters in the foreground, no text, no letters, no numbers, no logos, no sun
```

### 4.7 Le chantier (`decor-grue.png`)

```
Use the attached pigeon image only as a style reference: same outlines, shading and color quality. Do not draw any pigeon. Wide panoramic background for a 2D side-scrolling mobile game, straight side view, flat horizontal ground: a city construction site: half-built buildings with scaffolding, tower cranes, piles of bricks, concrete pipes, orange and white barriers, skyscrapers behind in haze. Light hazy blue sky. All scenery stays in the lower half of the image, the upper half is open sky with a few soft clouds. A thin plain strip of beige packed dirt runs along the whole bottom edge. Scenery evenly spread from left to right, nothing important cut by the left and right edges. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Softer, lighter and less saturated than the characters, with thinner outlines, so that the characters stand out. No characters in the foreground, no text, no letters, no numbers, no logos, no sun
```

### 4.8 L'arrivée : la fête foraine (`arrivee.png`)

```
Side view of a colorful funfair entrance: a big arch with light bulbs and an empty banner, a
Ferris wheel, striped circus tents, bunting flags, balloons. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white
background, no text, no characters
```
Format : `--ar 16:9`

### 4.9 Panneau de distance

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

## Étape 7 : la flèche, le drapeau et l'interface

Chaque prompt est prêt à coller dans Midjourney, réglages compris. **Pour garder le style du jeu**, ajoute ton image
`design/art/brut/Panneau de distance.png` comme référence de style (« Style Reference » sur le site, ou
`--sref <lien de l'image>`). C'est la meilleure référence ici : elle a déjà le bois et les contours du jeu.

Pour choisir parmi les propositions : l'objet entier dans l'image, bien droit, sans aucun texte ni
ombre, sur un fond vraiment blanc. Les textes sont écrits par le jeu.

### 7.1 La flèche de lancement (`fleche.png`)

Une seule image suffit, **pleine et colorée**. Le jeu en fera la version vide et la remplira avec la force. Elle doit être bien horizontale : c'est le jeu qui la fait tourner.

```
A single chunky cartoon arrow pointing to the right, perfectly horizontal, flat side view. Thick tapered body, narrow rounded tail on the left growing wider toward a big bold rounded arrowhead on the right. Glossy enamel surface shading from golden yellow at the tail to orange to cherry red at the head, with a golden rim all around. Funfair game object, one single solid piece, no gaps, centered. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark brown outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white background, no ground shadow --ar 3:1 --style raw --no text, letters, numbers, shadow
```

### 7.2 Le drapeau du record (`drapeau.png`)

Le mât à gauche, le tissu vers la droite. Le tissu doit rester **vide** : le jeu écrit « RECORD » et la distance dessus, et le fait onduler.

```
A tall victory flag planted in the ground, side view. Straight wooden pole on the left, topped with a shiny golden ball, a small tuft of grass and two little stones at its foot. One large cherry red pennant with a golden trim flies to the right from the top of the pole, gently waving, ending in a swallow tail. The cloth is wide, smooth and completely blank. Centered, full object visible. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark brown outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white background, no ground shadow --ar 1:1 --style raw --no text, letters, numbers, shadow
```

### 7.3 La barre de force (`force.png`)

La fente doit être **vide et sombre** : le jeu la remplit. La cloche doit être bien séparée du poteau, pour que je puisse la faire sonner.

```
A funfair high striker strength tester tower, straight front view, tall, narrow and perfectly vertical. Sturdy wooden post with golden bolts, a long straight empty vertical slot in dark brown running along its middle, a big shiny golden bell on top, a small blank cherry red plaque at the bottom. Symmetrical, the slot is completely empty with no marks, no hammer, no people. Centered, full object visible. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark brown outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white background, no ground shadow --ar 1:3 --style raw --no text, letters, numbers, shadow
```

### 7.4 Le grand panneau (`panneau-fin.png`)

*Facultatif.* Pour la carte de fin d'essai. Le centre doit être **vide et clair** pour que les gains soient lisibles.

```
A large blank wooden game panel, straight front view, rectangular with rounded corners. Thick frame of warm orange wooden planks with golden bolts in the corners, two small red and yellow funfair pennants hanging from the top edge, wide smooth empty center in pale cream parchment color. Symmetrical, game user interface element, completely blank. Centered, full object visible. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark brown outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white background, no ground shadow --ar 3:2 --style raw --no text, letters, numbers, shadow
```

### 7.5 La carte de gadget (`carte.png`)

*Facultatif.* Elle sert six fois dans l'écran des gadgets, donc elle doit rester simple.

```
A blank game shop card, straight front view, rectangular with rounded corners. Thin frame of warm orange wood with four small golden bolts, wide smooth empty center in pale cream color. Symmetrical, simple and clean, game user interface element, completely blank. Centered, full object visible. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark brown outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white background, no ground shadow --ar 3:2 --style raw --no text, letters, numbers, shadow
```

### 7.6 Le bouton (`bouton.png`)

*Facultatif.* Le jeu l'étire à la bonne taille et en fait les variantes de couleur.

```
A single wide blank game button, straight front view, long rectangle with very rounded ends. Glossy golden yellow enamel surface with a soft highlight along the top, thin warm wooden rim. Symmetrical, plain smooth middle, game user interface element, completely blank. Centered, full object visible. Polished modern 2D cartoon style, smooth clean rounded shapes, crisp even dark brown outlines, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, bold simple shapes readable at small size. Plain flat white background, no ground shadow --ar 4:1 --style raw --no text, letters, numbers, shadow
```

---

## Étape 8 : le logo (`logo.png`)

Le texte exact : **Put@#$ de pigeon**, sur deux lignes. Vérifie chaque caractère, surtout `@#$`, avant de
garder une image. Le socle sombre d'un seul tenant derrière les lettres est important : il évite
les trous blancs au détourage. Les lettres ne doivent pas être blanches. Le pigeon n'est pas dans
le logo : il vole déjà en dessous, dans le jeu.

```
Cartoon video game logo, lettering only. The text reads exactly "Put@#$ de pigeon" on two lines: first line "Put@#$" very large, second line "de pigeon" smaller. Chunky bouncy hand-drawn bubble letters, slightly tilted and uneven, full of attitude. "Put" in glossy golden yellow, the three symbols "@", "#" and "$" in cherry red like a comic book swear word, "de pigeon" in pale blue-grey. All the letters sit on one single continuous thick dark brown backing shape with no holes and no gaps. A tiny backwards red cap hangs on the letter P and two small grey feathers stick out of the sides. Polished modern 2D cartoon style, smooth clean rounded shapes, smooth cel shading with soft gradients and gentle highlights, bright harmonious colors, appealing high-quality casual mobile game art, no paper or grainy texture, readable at small size. Centered, full logo visible. Plain flat white background, no ground shadow, no other text, no characters --ar 2:1 --style raw
```

Dans ChatGPT, retire les réglages de la fin (`--ar 2:1 --style raw`) et demande une image en format large.

---

## Ensuite

Dépose les images dans `design/art/brut/`, avec les noms indiqués, et je m'occupe du détourage, du
découpage et de l'animation.
