# 02 - Structure projet recommandée

```txt
road-party-game/
├─ apps/
│  ├─ web/
│  │  ├─ src/
│  │  │  ├─ app/
│  │  │  ├─ pages/
│  │  │  │  ├─ HomePage.tsx
│  │  │  │  ├─ HostPage.tsx
│  │  │  │  ├─ JoinPage.tsx
│  │  │  │  └─ AdminPage.tsx
│  │  │  ├─ features/
│  │  │  │  ├─ host/
│  │  │  │  ├─ player/
│  │  │  │  └─ game/
│  │  │  ├─ phaser/
│  │  │  │  ├─ scenes/
│  │  │  │  └─ PhaserGame.tsx
│  │  │  ├─ socket/
│  │  │  └─ main.tsx
│  │  └─ package.json
│  │
│  └─ server/
│     ├─ src/
│     │  ├─ index.ts
│     │  ├─ sockets/
│     │  ├─ rooms/
│     │  ├─ players/
│     │  ├─ game/
│     │  ├─ db/
│     │  └─ config/
│     └─ package.json
│
├─ packages/
│  ├─ game-core/
│  │  ├─ src/
│  │  │  ├─ cards/
│  │  │  ├─ rules/
│  │  │  ├─ variants/
│  │  │  ├─ engine.ts
│  │  │  └─ types.ts
│  │  └─ package.json
│  │
│  ├─ shared/
│  │  ├─ src/
│  │  │  ├─ events.ts
│  │  │  ├─ game.ts
│  │  │  ├─ player.ts
│  │  │  └─ room.ts
│  │  └─ package.json
│  │
│  └─ ui/
│     ├─ src/
│     └─ package.json
│
├─ docker/
├─ docker-compose.yml
├─ package.json
├─ pnpm-workspace.yaml
├─ tsconfig.base.json
└─ .env.example
```

## Pourquoi un monorepo ?

Un monorepo permet de partager facilement :

- les types ;
- les règles ;
- les événements Socket.IO ;
- les composants ;
- les constantes.

Cela évite de dupliquer du code entre le serveur et le frontend.
