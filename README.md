# Road Party Game

Jeu de cartes temps réel avec écran TV partagé et smartphones comme mains privées. Le serveur est l'autorité: les clients envoient des intentions, le backend valide les règles via `packages/game-core`, applique l'état officiel et diffuse les états publics/privés.

## Stack

- PNPM workspaces
- React + Vite + TypeScript strict + Tailwind CSS
- Phaser.js pour le plateau TV
- Node.js + Fastify + Socket.IO
- Docker Compose

## Lancement local

```bash
pnpm install
pnpm dev
```

Ouvrir:

- TV: `http://localhost:5173/host`
- Smartphone: scanner le QR code ou ouvrir `http://localhost:5173/join/CODE`
- API santé: `http://localhost:4000/health`

Mode recommandé si un téléphone reste bloqué en chargement:

```bash
pnpm dev:single
```

Ouvrir alors la TV sur `http://localhost:4000/host` ou, depuis un téléphone, `http://IP_DU_PC:4000/join/CODE`.

Depuis un smartphone réel, utiliser l'adresse réseau affichée par Vite, par exemple `http://192.168.x.x:5173`. Socket.IO passe par la même origine via `/socket.io`, donc le téléphone n'a pas besoin d'accéder directement au port `4000`.

## Validation

```bash
pnpm check
pnpm test
pnpm build
docker compose config
```

## Docker

```bash
docker compose up --build
```

Pour forcer une URL API publique en production séparée, renseigner `VITE_SERVER_URL`. En local réseau et avec Docker Compose, laisser cette variable vide afin d'utiliser le proxy `/socket.io`.

Services:

- `web`: frontend servi par Nginx sur le port `5173`
- `server`: Fastify + Socket.IO sur le port `4000`
- `db`: PostgreSQL prêt pour la persistance future

## Architecture

```txt
road-party-game/
├─ apps/
│  ├─ web/
│  └─ server/
├─ packages/
│  ├─ game-core/
│  ├─ shared/
│  └─ ui/
├─ docker/
├─ docker-compose.yml
├─ package.json
├─ pnpm-workspace.yaml
└─ README.md
```

## Versions

Le dépôt contient des tags progressifs:

- `v0.1-init`
- `v0.2-lobby`
- `v0.3-realtime`
- `v0.4-game-core`
- `v0.5-tv-board`
- `v0.6-mobile-hand`
- `v0.7-variants`
- `v0.8-docker`
- `v0.9-polish`
- `v1.0-final`
