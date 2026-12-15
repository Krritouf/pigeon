# Game Brief: Put@#$ de pigeon (ex Casse-Cou)

## In your words
« J'aimerai qu'on commence un jeu qui ressemble un peu à Super Toss The Turtle. On va le commencer en HTML, on verra ensuite si on passe sur quelque chose de plus natif pour android. L'idée est qu'on lance un personnage au début. Reste encore à voir comment ... Un canon ? Un coup de club de golf ? Un coup de batte de baseball ? Peut être un peu de tout ca, en fonction de l'évolution du score du joueur, on pourrait proposer différent types de lancement. Le but du jeu est d'envoyer le personnage le plus loin possible. Le personnage pourra rebondir quand il touche le sol, idéalement avec une petite animation où on voit que l'impact est tout de même douloureux (Sans avoir quelque chose de trop réaliste, ca doit rester un jeu fun, pas quelque chose de gore ...). Il faudra aussi des gadgets, pour permettre aux joueurs d'envoyer le personnage encore plus loin. Il y aura fatalement un marché où acheter ces gadgets. Le joueur pourra gagner de l'argent du jeu en fonction de la distance à laquelle il envoie le personnage (Ajout d'argent à chaque tentative, pas uniquement lié au meilleur score) »
- 1. Personnage : un cascadeur
- 2–8 : « Tu choisis pour tout, prends les options habituelles »

**Pitch:** Un cascadeur casqué trop sûr de lui se fait expédier à coups de batte, de club ou de canon ; il rebondit, il gémit, il rapporte des sous, et on lui achète des gadgets pour aller toujours plus loin.

**Genre:** jeu de lancer pour la distance, avec améliorations (launch-for-distance upgrade game)

**Controls:** clic/tap au bon moment pour frapper ; golf et canon : un clic fixe l'angle, un second la puissance ; en vol, clic/tap (ou Espace) pour une charge de gadget. *(inferred (strong))*

**Question:** est-ce que « lancer → gagner un peu → acheter → relancer plus loin » donne envie d'enchaîner les essais pendant 15 minutes ?

**Hooks:** chaque choc fait mal mais drôle (le personnage s'écrase et s'étire, étoiles, bosse qui gonfle, il râle) ; chaque essai paie, même raté.

**Intent:** payoff builds (from « ajout d'argent à chaque tentative »)

## Look and references
- Look: cartoon « rubber-hose » *(provisional)*. Ambiance : slapstick ensoleillé, une journée de foire qui tourne mal. Échelle : 2D vue de côté, 1280×720 mis à l'échelle de la fenêtre. Formes : cascadeur rond et élastique (s'écrase à l'impact, s'étire en vol) ; objets au sol nets, contours épais, chacun avec sa silhouette. Valeurs : le cascadeur est le plus vif à l'écran (combinaison rouge, casque blanc étoilé), le décor plus doux et désaturé. Palette : ciel bleu pâle qui vire à l'orange avec la distance ; herbe vert pomme (sol) ; jaune moutarde (argent, interface) ; rouge cerise (personnage) ; ombres violacées, lumières chaudes. Règles : contour noir de 3 px sur tout ce qui joue, aplats avec une ombre. Signature : panneaux de distance en bois tous les 100 m, et le cascadeur garde pansements et bosses d'un essai à l'autre pendant la partie. Every figure drawn, no emoji, no plain circles.
- References: Super Toss The Turtle et Kitten Cannon (la boucle lancer → argent → achats) ; les vieux cartoons rubber-hose (le personnage qui s'écrase et rebondit).
- View: 2D · Camera: suit le personnage en vol, léger dézoom à grande vitesse, puis retour au lanceur.

## First minute
Le cascadeur est sur un petit tee à côté d'un batteur. Une jauge oscille ; un texte court : « Clique au bon moment ! ». Le joueur clique, le coup part, le cascadeur s'envole en hurlant, la caméra le suit. Il frappe le sol, s'écrase comme une crêpe, rebondit avec des étoiles autour de la tête, roule et s'arrête vers 90 m. L'écran de fin d'essai affiche la distance et l'argent gagné (« +45 $ »), puis « Relancer » et « Marché ». Au marché, un premier gadget est presque abordable ; au troisième essai il l'achète et voit tout de suite qu'il va plus loin : la boucle paie pour la première fois.

## Challenge
Les deux premiers essais apprennent le rythme. Vers 2–3 minutes, l'argent ne suffit plus pour tout : il faut choisir entre améliorer le lanceur, plus de charges de vol ou plus de rebond. La boue et les bottes de foin au sol arrêtent net un bel essai. Un essai raté ne coûte que du temps : il rapporte toujours un peu. Plus tard, le club de golf (débloqué à 300 m) puis le canon (à 1 000 m) changent la façon de lancer, et les prix montent plus vite que les gains, si bien que chaque achat se mérite. *(provisional)*

## Core loop
- Lancer avec le lanceur choisi (timing, angle, puissance).
- En vol : utiliser ses charges pour se relancer, profiter des trampolines, ressorts et ventilateurs au sol.
- À l'arrêt : argent selon la distance, bonus si record.
- Au marché : acheter gadgets et améliorations, puis relancer plus loin.

## Goal & fail state
- But : atteindre la fête foraine à 5 km ; une fois franchie, « Fini ! », et on peut continuer pour le record. *(provisional)*
- Pas d'échec dur : un essai se termine quand le cascadeur s'arrête ; la partie, à l'arrivée.

## Features
- [x] Trois lanceurs débloqués par record : batte (timing), club de golf à 300 m (angle + puissance), canon à 1 000 m (angle + charge)
- [x] Vol et rebonds en physique simple à pas fixe ; à l'impact, le cascadeur s'écrase et s'étire, étoiles, bosses, il râle, sans rien de gore
- [x] Charges de vol au tap : fusil à confettis qui donne un coup vers l'avant et vers le haut ; le nombre de charges s'achète
- [x] Objets au sol générés au fil de la distance : trampoline, ressort, ventilateur (bonus), flaque de boue, botte de foin (freins)
- [x] De l'argent à chaque essai selon la distance, plus un bonus de record
- [x] Un marché de 5 à 6 améliorations à niveaux : puissance du lanceur, charges, rebond (casque à ressort), aérodynamisme (cape), aimant à pièces, parachute-planeur
- [x] Pièces à ramasser en vol
- [x] Panneaux de distance, record affiché, sauvegarde locale de la progression
- [ ] Sons générés par le navigateur : coup de batte, « ouille », boing, caisse enregistreuse

## Your systems
- lanceurs multiples débloqués selon le score · in the slice
- rebonds avec animation d'impact douloureuse mais fun · in the slice
- gadgets pour aller plus loin · in the slice
- marché pour acheter les gadgets · in the slice
- argent gagné à chaque tentative selon la distance · in the slice

## Keep
-

## Avoid
- Le gore, l'impact trop réaliste
- Super Toss The Turtle's name, art, characters and UI

## Out of scope
- Classement en ligne : needs a server, not built yet
- Achats réels et publicités : not built yet
- Application Android native : grow it (ici, une version navigateur jouable au tap, contrôle tactile non testé)
- Plusieurs personnages ou costumes à collectionner : grow it

## Build order
1. La tranche : batte, vol, rebonds avec l'animation d'impact, argent à chaque essai, marché et améliorations, charges de vol, objets au sol, golf et canon à débloquer, arrivée à 5 km.

---
**Kill condition:** si après deux réglages le cinquième essai n'apporte rien de plus que le premier.

**Who it's for / what they feel:** parties courtes, l'envie de « encore un essai » et un rire à chaque gamelle. *(guessed)*

**Games you love / don't:** Super Toss The Turtle (le jeu de lancer avec gadgets et marché).
