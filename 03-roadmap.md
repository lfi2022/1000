# 03 - Roadmap de développement

## Version 0.1 - Lobby jouable

Objectif : prouver que la TV et les smartphones communiquent.

Fonctions :

- créer une partie ;
- générer un code de salon ;
- afficher un QR code ;
- rejoindre avec un pseudo ;
- afficher les joueurs connectés sur la TV ;
- gérer la déconnexion simple.

Critère de réussite :

```txt
Je lance /host sur la TV.
Je scanne avec mon téléphone.
Mon nom apparaît sur l'écran TV.
```

## Version 0.2 - Premier moteur de cartes

Fonctions :

- créer un deck ;
- mélanger ;
- distribuer les cartes ;
- afficher la main sur smartphone ;
- jouer une carte ;
- piocher ;
- défausser ;
- afficher le tour actuel.

Critère de réussite :

```txt
Chaque joueur a des cartes privées.
Le serveur sait à qui c'est le tour.
Une carte jouée apparaît sur la TV.
```

## Version 0.3 - Règles classiques

Fonctions :

- cartes distance ;
- cartes attaque ;
- cartes défense ;
- cartes immunité ;
- limite de distance ;
- victoire ;
- score de fin.

## Version 0.4 - Plateau animé

Fonctions :

- intégration Phaser ;
- animation des cartes jouées ;
- déplacement des véhicules ;
- effets visuels ;
- sons ;
- transitions.

## Version 0.5 - Variantes

Fonctions :

- mode classique ;
- mode chaos ;
- mode turbo ;
- mode météo ;
- mode 6 à 8 joueurs ;
- nombre de cartes configurable ;
- cartes spéciales activables/désactivables.

## Version 1.0 - Première version publique

Fonctions :

- interface propre ;
- responsive ;
- reconnexion ;
- persistance légère ;
- écran de fin ;
- statistiques ;
- déploiement Docker ;
- domaine HTTPS.
