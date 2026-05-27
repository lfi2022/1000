# 07 - Déploiement Docker

## Objectif

Avoir un déploiement simple sur serveur privé.

## Services recommandés

```txt
web       Frontend React buildé
server    Backend Node.js + Socket.IO
db        PostgreSQL ou MariaDB
proxy     Nginx Proxy Manager ou Traefik
```

## Exemple docker-compose

```yaml
services:
  web:
    build:
      context: .
      dockerfile: docker/web.Dockerfile
    restart: unless-stopped
    depends_on:
      - server

  server:
    build:
      context: .
      dockerfile: docker/server.Dockerfile
    restart: unless-stopped
    environment:
      NODE_ENV: production
      DATABASE_URL: ${DATABASE_URL}
      CORS_ORIGIN: ${CORS_ORIGIN}
    depends_on:
      - db

  db:
    image: postgres:16
    restart: unless-stopped
    environment:
      POSTGRES_DB: roadgame
      POSTGRES_USER: roadgame
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - db_data:/var/lib/postgresql/data

volumes:
  db_data:
```

## Domaines possibles

```txt
game.lfinfo.be        Interface complète
game.lfinfo.be/host   TV
game.lfinfo.be/join   Smartphone
api.game.lfinfo.be    Backend
```

Ou plus simple :

```txt
game.lfinfo.be        Frontend
game.lfinfo.be/socket Socket.IO via reverse proxy
```

## Points importants

- HTTPS obligatoire ;
- WebSocket bien proxifié ;
- CORS configuré proprement ;
- logs activés ;
- redémarrage automatique ;
- sauvegarde de la base si comptes/statistiques.
