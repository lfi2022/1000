# 05 - Événements Socket.IO

## Principe

Les clients envoient des intentions.
Le serveur répond avec un état validé.

## Événements client → serveur

```ts
type ClientToServerEvents = {
  "room:create": (payload: CreateRoomPayload, callback: RoomCreatedResponse) => void;
  "room:join": (payload: JoinRoomPayload, callback: JoinRoomResponse) => void;
  "game:start": (payload: StartGamePayload) => void;
  "game:action": (payload: PlayerActionPayload) => void;
  "player:ready": (payload: PlayerReadyPayload) => void;
  "player:reaction": (payload: PlayerReactionPayload) => void;
};
```

## Événements serveur → client

```ts
type ServerToClientEvents = {
  "room:updated": (payload: RoomPublicState) => void;
  "game:state": (payload: PublicGameState) => void;
  "game:private-state": (payload: PrivatePlayerState) => void;
  "game:event": (payload: GameEvent) => void;
  "error:message": (payload: ErrorPayload) => void;
};
```

## État public vs privé

### TV

La TV reçoit :

- joueurs ;
- scores ;
- état visible ;
- événements ;
- animations.

Elle ne reçoit pas les mains privées.

### Smartphone

Chaque smartphone reçoit :

- sa main ;
- ses actions possibles ;
- ses objectifs éventuels ;
- l'état public utile.

## Exemple de flux

```txt
Joueur A joue une carte attaque contre Joueur B

1. Smartphone A → game:action
2. Serveur → validation
3. Serveur → mise à jour état officiel
4. TV → game:event animation attaque
5. Tous → game:state public
6. Joueur A et B → game:private-state mis à jour
```
