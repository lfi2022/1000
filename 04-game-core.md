# 04 - Moteur de jeu

## Objectif

Le moteur de jeu doit être indépendant du frontend et du backend.

Il reçoit :

```ts
GameState + PlayerAction
```

Il retourne :

```ts
UpdatedGameState + GameEvent[]
```

## Exemple de types

```ts
export type CardType =
  | "distance"
  | "attack"
  | "defense"
  | "immunity";

export type Card = {
  id: string;
  name: string;
  type: CardType;
  value?: number;
  effect?: string;
};

export type Player = {
  id: string;
  name: string;
  hand: Card[];
  distance: number;
  status: PlayerStatus[];
  immunities: string[];
};

export type GameState = {
  id: string;
  players: Player[];
  deck: Card[];
  discardPile: Card[];
  currentPlayerId: string;
  direction: 1 | -1;
  phase: "lobby" | "playing" | "ended";
  variants: GameVariant;
};
```

## Actions possibles

```ts
export type PlayerAction =
  | { type: "PLAY_CARD"; playerId: string; cardId: string; targetPlayerId?: string }
  | { type: "DISCARD_CARD"; playerId: string; cardId: string };
```

La pioche et le changement de tour ne sont pas des intentions client.
Le serveur pioche automatiquement une carte au debut du tour du joueur, puis
le joueur doit soit jouer une carte, soit en defausser une. Ces deux actions
terminent le tour et declenchent le joueur suivant.

## Principe de validation

Chaque action doit être validée :

```txt
Le joueur existe ?
C'est son tour ?
La carte est dans sa main ?
La cible est valide ?
La règle autorise cette carte ?
L'effet est applicable ?
```

## Exemple de fonction principale

```ts
export function applyAction(
  state: GameState,
  action: PlayerAction
): {
  state: GameState;
  events: GameEvent[];
} {
  // 1. valider l'action
  // 2. appliquer la règle
  // 3. générer les événements
  // 4. retourner le nouvel état
}
```

## Pourquoi cette séparation est importante

Avec cette approche, tu peux tester toutes les règles sans lancer le serveur ni l'interface.

Exemple :

```txt
Un joueur bloqué ne peut pas jouer une carte distance.
Une carte réparation supprime une panne.
Une carte immunité annule une attaque.
```
