# 06 - Système de variantes

## Objectif

Les variantes doivent permettre de modifier le jeu sans réécrire le moteur.

## Exemple de configuration

```ts
export type GameVariant = {
  mode: "classic" | "chaos" | "turbo" | "custom";

  minPlayers: number;
  maxPlayers: number;

  startingCards: number;
  targetDistance: number;

  allowTeams: boolean;
  allowSpecialCards: boolean;
  allowWeatherEvents: boolean;
  allowRandomEvents: boolean;

  turnTimerSeconds?: number;

  deckMultipliers: {
    distance: number;
    attack: number;
    defense: number;
    special: number;
  };
};
```

## Modes possibles

### Mode classique

- 2 à 4 joueurs ;
- peu d'événements ;
- règles simples ;
- idéal pour apprendre.

### Mode chaos

- 4 à 8 joueurs ;
- plus de sabotages ;
- événements globaux ;
- cartes spéciales ;
- parties imprévisibles.

### Mode turbo

- timer court ;
- objectif réduit ;
- animations rapides ;
- parfait pour des parties de 10 minutes.

### Mode météo

Ajoute des événements :

- pluie ;
- brouillard ;
- neige ;
- verglas ;
- travaux ;
- bouchons.

### Mode équipe

- 2 contre 2 ;
- 3 contre 3 ;
- distance partagée ;
- bonus collectifs.

## Exemples de cartes spéciales

```txt
Rétroviseur
Renvoie une attaque à son envoyeur.

Dépanneuse express
Supprime immédiatement une panne.

Radar
Force un joueur à passer son prochain tour s'il dépasse une limite.

Nitro
Double la prochaine carte distance.

Péage
Tous les joueurs doivent défausser une carte.

GPS
Permet de choisir une carte dans la défausse.
```
