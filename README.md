# Le Magicien des Couleurs

**▶ Jouer : https://narusly.github.io/magicien-des-couleurs/**

Un jeu de plateforme dans le navigateur, d'après l'idée de l'album d'Arnold Lobel.

Au commencement, le monde est gris. Un vieux magicien invente une première couleur, puis une autre… mais chaque couleur, à force d'être partout, finit par tourner mal. Chaque niveau commence donc par le bon côté de sa couleur et glisse peu à peu vers son mauvais côté, jusqu'à un boss.

| Niveau | Côté positif | Côté négatif | Boss |
|---|---|---|---|
| Le Monde Gris (tutoriel) | le calme | l'ennui, tout se répète | — |
| Le Pays Bleu | la mer, le ciel | la tristesse, le déluge | le Grand Chagrin |
| Le Pays Jaune | le soleil, l'été | la canicule, l'éblouissement | le Soleil Brûlant |
| Le Pays Rouge | l'élan, la passion | la colère, le feu | le Taureau de la Colère |
| Le Pays Vert | le printemps | l'envahissement, la jalousie | l'Envie |
| Le Pays Orange | la fête foraine | l'excitation qui ne s'arrête plus | le Diable à Ressort |
| Le Pays Violet | le rêve | le cauchemar, le noir | le Cauchemar |

## Commandes

| Action | Clavier | Manette PS5 |
|---|---|---|
| Se déplacer | ← → ou Q D | stick ou croix directionnelle |
| Sauter (garder = plus haut) | Espace (ou ↑ / Z) | Croix |
| Lancer un sort | X ou J | Carré |
| Élan (dès le pays rouge) | C ou L | Rond, R1 ou R2 |
| Grimper aux lianes | ↑ ↓ ou Z S | haut / bas |
| Descendre d'une planche | ↓ + Espace | bas + Croix |
| Pause et commandes | Échap | OPTIONS |
| Plein écran | F11 | — |

Le son démarre à la première touche du clavier (règle des navigateurs). La manette se branche en USB ou en Bluetooth, et la partie est sauvegardée dans le navigateur.

Les boss ne craignent les sorts (ou un saut sur la tête) que lorsqu'ils faiblissent : ils sont alors entourés d'un cercle blanc.

## Fabrication

- JavaScript et Canvas 2D, sans bibliothèque ni image : tout est dessiné par le code.
- Les musiques sont synthétisées en direct (Web Audio). Un même thème revient dans chaque niveau, joué par les instruments de la couleur, et se déforme quand le côté négatif prend le dessus.
- `tools/test.py` vérifie avec la vraie physique du jeu que chaque niveau peut se finir, puis fait battre chaque boss par un robot.

Pour jouer hors ligne sous Windows : télécharger le dépôt et lancer `jouer.bat`.

## Droits d'auteur

© 2026 Maxime Fruntes. Tous droits réservés.

Le code de ce dépôt est visible pour être lu, et le jeu pour être joué, mais aucune licence n'est accordée. Télécharger le jeu pour y jouer est permis. Réutiliser, modifier ou redistribuer le code demande l'accord de l'auteur.

D'après *Le Magicien des couleurs* d'Arnold Lobel. Projet de fan, non commercial : l'histoire et le titre de l'album restent à leurs ayants droit.
