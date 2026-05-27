# 08 - Checklist de démarrage

## Initialisation

- [ ] Créer le dépôt Git
- [ ] Initialiser pnpm workspace
- [ ] Créer `apps/web`
- [ ] Créer `apps/server`
- [ ] Créer `packages/shared`
- [ ] Créer `packages/game-core`
- [ ] Configurer TypeScript
- [ ] Configurer ESLint/Prettier

## Frontend

- [ ] Installer React + Vite
- [ ] Installer Tailwind CSS
- [ ] Créer les routes principales
- [ ] Créer page `/host`
- [ ] Créer page `/join/:roomCode`
- [ ] Ajouter client Socket.IO
- [ ] Afficher QR code du salon

## Backend

- [ ] Installer Node.js + Fastify
- [ ] Installer Socket.IO
- [ ] Créer serveur HTTP
- [ ] Créer gestion des rooms
- [ ] Créer création de code salon
- [ ] Créer join room
- [ ] Diffuser état du lobby

## Game core

- [ ] Définir les types Card, Player, GameState
- [ ] Créer un deck de test
- [ ] Mélanger le deck
- [ ] Distribuer les cartes
- [ ] Gérer le tour par tour
- [ ] Valider une carte jouée

## Premier objectif concret

```txt
Créer une partie sur /host.
Scanner un QR code.
Rejoindre depuis un smartphone.
Voir le pseudo apparaître sur la TV.
```

Une fois ça fait, le projet existe vraiment.
