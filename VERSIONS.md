# Versions

## v0.1-init

- Git initialisé.
- Monorepo PNPM créé.
- Workspaces `apps/web`, `apps/server`, `packages/shared`, `packages/game-core`, `packages/ui`.
- TypeScript strict, ESLint et Prettier configurés.

## v0.2-lobby

- Création de salon depuis `/host`.
- Code de salon et QR code.
- Rejoindre depuis `/join/:roomCode`.
- Liste des joueurs connectés diffusée à la TV.

## v0.3-realtime

- Socket.IO typé avec événements client vers serveur et serveur vers client.
- Séparation état public TV et état privé smartphone.
- Reconnexion via token joueur conservé côté smartphone.

## v0.4-game-core

- Deck, pioche, défausse et distribution.
- Validation serveur des tours et des cartes jouées.
- Cartes distance, attaque, défense, immunité et spéciales.
- Test Node natif sur le moteur de règles.

## v0.5-tv-board

- Interface TV `/host`.
- Plateau Phaser redimensionnable.
- Progression des joueurs, journal d'événements, météo et tour actuel.

## v0.6-mobile-hand

- Interface smartphone `/join/:roomCode`.
- Main privée reçue via `game:private-state`.
- Intentions piocher, jouer, défausser et fin de tour.

## v0.7-variants

- Modes classic, chaos, turbo et weather.
- Paramètres joueurs, cartes de départ, distance cible, météo et multiplicateurs de deck.
- Page `/admin` de consultation des variantes.

## v0.8-docker

- Dockerfile serveur Node/Fastify.
- Dockerfile web Nginx.
- Docker Compose avec `web`, `server` et `db`.

## v0.9-polish

- UI responsive TV/mobile.
- Composants partagés `Button`, `CardView`, `LoadingScreen`, `ProgressBar`.
- Documentation de lancement et validation.

## v1.0-final

- Version locale prête à tester.
- Builds web/server validés.
- Serveur autoritaire, variantes, plateau TV, main smartphone et Docker Compose.

## v1.1-network-playable

- Correction du chargement infini quand l'app est ouverte depuis un smartphone ou une IP réseau.
- URL Socket.IO déduite automatiquement depuis l'hôte courant.
- Écran d'erreur avec bouton de reconnexion au lieu d'un spinner infini.
- Docker Compose laisse l'URL API dynamique par défaut en local.

## v1.1.1-same-origin-socket

- Socket.IO passe par `/socket.io` sur la même origine que le frontend.
- Proxy Vite en développement vers le backend `localhost:4000`.
- Proxy Nginx Docker vers le service `server`.
- Corrige les smartphones qui peuvent charger `/join/:code` mais pas ouvrir le port backend `4000`.

## v1.1.2-stable-host-connect

- Socket.IO demarre en polling puis upgrade en WebSocket.
- Timeout manuel pour remplacer le spinner infini par un diagnostic.
- `/host` et `/join/:code` affichent un bouton de reconnexion si le proxy est lent.

## v1.1.3-single-origin-server

- Le serveur Fastify peut servir le build web directement.
- Nouveau script `pnpm dev:single` pour lancer TV, smartphone et Socket.IO sur le port `4000`.
- Contourne les timeouts de proxy Vite observes sur certains reseaux Windows/mobile.

## v1.2.0-lobby-ai

- Le plateau TV affiche les joueurs des le lobby, avant le demarrage.
- Le smartphone affiche un statut lobby avec joueurs connectes et minimum requis.
- Boutons TV pour ajouter une IA ou completer automatiquement les places manquantes.
- Les IA peuvent jouer des tours simples cote serveur.

## v1.2.1-classic-rules

- Tous les joueurs commencent avec un feu rouge (`stopped`).
- Impossible de poser une carte distance avant un Feu vert.
- Une pioche maximum par tour et obligation de piocher avant de jouer si la pioche existe.
- La main est completee automatiquement jusqu'au nombre de cartes de depart apres une carte jouee ou defaussee.
- Tests moteur ajoutes pour les regles de feu vert et de taille de main.

## v1.3.0-classic-deck-responsive-ui

- Deck classique rapproche du jeu de course original: 106 cartes, sans cartes speciales.
- Cartes classiques: bornes, attaques, parades et bottes avec les comptes usuels.
- Les modes chaos, turbo, meteo et custom ajoutent les cartes speciales.
- Cartes UI redesign: couleur par famille, valeur lisible et format responsive.
- Ecrans TV/mobile plus adaptatifs sur petits et grands ecrans.

## v1.3.1-targeted-attacks

- Le choix de cible s'ouvre au moment de jouer une carte attaque.
- Une attaque exige une cible valide et ne peut pas viser son lanceur.
- Une cible peut cumuler plusieurs attaques differentes.
- Une cible ne peut pas cumuler deux fois la meme attaque.
- Les cibles deja touchees ou protegees sont desactivees dans l'interface mobile.

## v1.3.2-family-table-theme

- Theme clair et plus convivial, moins sombre/tech.
- Palette table de jeu: fond creme, verts, rouges et jaunes chaleureux.
- Cartes et boutons eclaircis avec contrastes conserves.
- Plateau TV Phaser passe sur un fond clair.
- Ecrans lobby, join, admin et connexion harmonises.

## v1.4.0-deadline-branding

- Le jeu devient DeadLine.
- Slogan integre: "Only one reaches the finish line."
- Logo ajoute dans `apps/web/public/assets/brand/deadline-logo.png`.
- Dossiers assets prepares pour les futurs logos et pictogrammes de cartes.
- Branding applique aux ecrans home, host, join, lobby, smartphone, admin, connexion et plateau TV.

## v1.4.1-deadline-cards

- Nomenclature des cartes alignee sur l'univers DEADLINE.
- Chaque carte expose un champ `asset` vers `/assets/cards/*.png`.
- Fallback visuel ajoute quand un PNG de carte n'existe pas encore.
- Gros QR code retire de l'interface TV au profit du code salon et de l'URL.
- Documentation cartes ajoutee dans `docs/cards.md`.

## v1.5.0-french-i18n-board

- Interface traduite en francais sur les ecrans principaux.
- Base i18n ajoutee pour preparer les futures langues.
- Cartes affichees en francais avec textes localises `fr` et prevision `en`.
- Plateau TV Phaser remanie en piste perspective avec ligne d'arrivee et pions volumetriques.
- Journal, meteo, variantes et statuts TV affiches en francais.

## v1.5.1-classic-only-deck

- References aux autres modes retirees de l'application et des docs courantes.
- Mode classique unique cote frontend, moteur et types partages.
- Deck de base recale sur la composition fournie: 108 cartes.
- Cartes renommees: Ignition, Cale, Embouteillage, A sec, Breakdown, Crevaison, Garage, Quick Fix, Refill, Back on Track, distances et boucliers.
- Cartes speciales retirees du moteur pour le moment.

## v1.5.2-neon-racing-da

- Direction artistique neon racing appliquee aux ecrans web, au plateau TV et aux composants UI.
- Les cartes PNG presentes dans `apps/web/public/assets/cards/` deviennent le visuel principal des cartes.
- Boutons, loader, progress bar, lobby, host et smartphone passent sur une palette nuit urbaine.
- Plateau Phaser recolore en circuit sombre neon avec pions lumineux.

## v1.5.3-turn-flow

- Pioche automatique au debut du tour cote serveur.
- Suppression des intentions client Piocher et Fin du tour.
- Jouer ou defausser termine le tour et declenche le joueur suivant.
- Une reparation de panne, crevaison ou accident impose de rejouer Ignition avant les kilometres.
- IA ajustee pour jouer ou defausser pendant son tour.
- Documentation moteur alignee avec le flux classique.

## v1.5.4-action-log

- Serveur local redemarre pour eviter les anciens builds en memoire.
- Journal TV enrichi avec nom du joueur, carte jouee et cible des attaques.
- Journal mobile ajoute sous la main du joueur.
- Textes d'interface francais normalises en ASCII pour eviter les caracteres corrompus.

## v1.5.5-strict-card-play

- Les cartes inutiles sont refusees par le moteur serveur.
- Impossible de jouer Ignition si le joueur roule deja.
- Impossible de jouer une reparation si le joueur ne subit pas la panne correspondante.
- Un joueur bloque doit reparer avec la bonne carte, jouer la protection pertinente ou defausser.
- Le journal garde l'action principale du joueur en haut, avant les evenements automatiques de tour.

## v1.5.6-player-status-landscape-hand

- Etat joueur affiche sur la TV: roule, a l'arret, en panne, crevaison, a sec ou embouteillage.
- Etat du joueur affiche aussi sur smartphone.
- Main smartphone compacte en six colonnes pour voir les cartes sur une ligne.
- Ecran smartphone force en paysage avec message clair en portrait.

## v1.5.7-playtest-rules-pwa

- Main smartphone alignee sur 7 cartes en largeur.
- PWA configuree en fullscreen paysage avec service worker cache.
- Affichage de plusieurs malus et des atouts/bottes actifs sur TV et smartphone.
- Les cartes defaussees retournent dans la pioche.
- Les atouts sont jouables a tout moment: +100 bornes, ou +300 en coup fourre.
- Les attaques sont autorisees meme si le joueur est a l'arret ou en panne.
- Les reparations non Cale ne demandent plus de rejouer Ignition.
- Message de fin de partie quand un joueur atteint 1000 km.

## v1.5.8-counter-preprod

- Les atouts ajoutes spontanement donnent 100 bornes, pas des points.
- Une attaque correspondant a un atout en main propose une contre-attaque immediate.
- Le coup fourre annule l'attaque, pose l'atout, ajoute 300 bornes et repioche pour revenir a 6 cartes.
- Ajout des actions serveur `COUNTER_ATTACK` et `DECLINE_COUNTER`.
- Ajout d'une configuration Docker Compose pre-prod exposee uniquement en local.
- Ajout d'un exemple de reverse proxy Nginx pour `https://deadline.lfinfo.be`.
- Documentation de deploiement Linux ajoutee.
- Pre-prod ajustee pour Nginx Proxy Manager externe `10.0.100.2` vers serveur DeadLine `10.0.100.17:8080`.

## v1.5.9-bornes-only

- Suppression du champ score de l'etat public et du modele joueur.
- La progression affichee et transportee cote client est uniquement exprimee en bornes.

## v1.5.10-restart-vip-exact

- Bouton Relancer ajoute sur la TV quand la partie est terminee.
- VIP Pass immunise contre Cale et Embouteillage.
- VIP Pass retire aussi Embouteillage deja actif quand il est joue.
- Back on Track et Ignition deviennent inutiles quand VIP Pass couvre deja l'effet.
- Les atouts restent permanents toute la partie.
- Les cartes bornes et atouts spontanes doivent atteindre 1000 exactement.
- Le coup fourre peut depasser 1000 bornes et termine la partie.
