# DeadLine

**Only one reaches the finish line.**

Jeu de cartes temps reel avec ecran TV partage et smartphones comme mains privees. Le serveur est l'autorite: les clients envoient des intentions, le backend valide les regles via `packages/game-core`, applique l'etat officiel et diffuse les etats publics/prives.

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
- API sante: `http://localhost:4000/health`

Mode recommande si un telephone reste bloque en chargement:

```bash
pnpm dev:single
```

Ouvrir alors la TV sur `http://localhost:4000/host` ou, depuis un telephone, `http://IP_DU_PC:4000/join/CODE`.

Depuis un smartphone reel, utiliser l'adresse reseau affichee par Vite, par exemple `http://192.168.x.x:5173`. Socket.IO passe par la meme origine via `/socket.io`, donc le telephone n'a pas besoin d'acceder directement au port `4000`.

## Assets

- Logo DeadLine: `apps/web/public/assets/brand/deadline-logo.png`
- Futurs logos, pictogrammes et illustrations de cartes: `apps/web/public/assets/cards/`
- Nomenclature des cartes: `docs/cards.md`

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

Pour forcer une URL API publique en production separee, renseigner `VITE_SERVER_URL`. En local reseau et avec Docker Compose, laisser cette variable vide afin d'utiliser le proxy `/socket.io`.

Services:

- `web`: frontend servi par Nginx sur le port `5173`
- `server`: Fastify + Socket.IO sur le port `4000`
- `db`: PostgreSQL pret pour la persistance future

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

Le depot contient des tags progressifs, de `v0.1-init` jusqu'a `v1.4.0-deadline-branding`.
