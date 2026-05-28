# 01 - Architecture du projet

## Vue d'ensemble

```txt
Smartphone joueur
React PWA
   ↓↑ Socket.IO

Backend Node.js
Game engine + salons + état officiel
   ↓↑ Socket.IO

TV / écran principal
React + Phaser
```

## Interfaces prévues

```txt
/                 Accueil
/host             Écran TV / création de partie
/join/:roomCode   Interface smartphone joueur
/admin            Réglages, variantes, debug
```

## Responsabilités

### apps/web

Contient toute l'interface utilisateur :

- écran TV ;
- interface smartphone ;
- écran admin ;
- composants React ;
- intégration Phaser.

### apps/server

Contient le serveur temps réel :

- création des salons ;
- gestion des joueurs ;
- Socket.IO ;
- validation des actions ;
- persistance éventuelle ;
- reconnexion.

### packages/game-core

Contient les règles pures du jeu :

- cartes ;
- pioche ;
- défausse ;
- tours ;
- attaques ;
- défenses ;
- variantes ;
- calcul des scores.

Ce package ne doit pas dépendre de React, Socket.IO ou de la base de données.

### packages/shared

Types TypeScript communs :

- Player;
- Room;
- GameState;
- Card;
- ClientEvent;
- ServerEvent.

### packages/ui

Composants UI réutilisables :

- bouton ;
- carte ;
- modal ;
- layout ;
- écran de chargement ;
- affichage du code de salon et du lien de connexion.

## Règle d'or

Toute règle de jeu doit être dans `game-core`.

L'affichage ne doit jamais contenir de logique métier importante.
