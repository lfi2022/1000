import type { GameVariant } from "@road-party/shared";

export const variants: GameVariant[] = [
  {
    mode: "classic",
    minPlayers: 2,
    maxPlayers: 4,
    startingCards: 6,
    targetDistance: 1000,
    allowTeams: false,
    deckMultipliers: { distance: 1, attack: 1, defense: 1 },
  },
];
