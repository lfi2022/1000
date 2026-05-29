# Pre-prod Linux

Objectif: servir DeadLine via Nginx Proxy Manager sur `10.0.100.2`, en HTTPS public `https://deadline.lfinfo.be`, vers le serveur DeadLine `10.0.100.17`.

## Variables

Copier `.env.preprod.example` vers `.env` sur le serveur et changer `POSTGRES_PASSWORD`.

```bash
cp .env.preprod.example .env
```

## Lancement

```bash
docker compose -f docker-compose.preprod.yml --env-file .env up -d --build
```

L'application web ecoute sur l'IP LAN du serveur DeadLine:

```txt
10.0.100.17:8080
```

Le backend Socket.IO reste sur le reseau Docker interne. Le conteneur web Nginx proxy `/socket.io/` vers le backend.

## Nginx Proxy Manager

Dans NPM sur `10.0.100.2`, creer un Proxy Host:

```txt
Domain Names: deadline.lfinfo.be
Scheme: http
Forward Hostname / IP: 10.0.100.17
Forward Port: 8080
Websockets Support: enabled
SSL: Request/Use certificate, Force SSL enabled
```

La configuration `docker/deadline.lfinfo.be.nginx.conf` reste fournie comme reference Nginx equivalente si NPM est remplace par un Nginx classique.

Penser a autoriser le flux LAN de `10.0.100.2` vers `10.0.100.17:8080` dans le firewall du serveur DeadLine.

## Verification

```bash
curl -I http://10.0.100.17:8080/host
curl -I http://10.0.100.17:8080/manifest.webmanifest
```
