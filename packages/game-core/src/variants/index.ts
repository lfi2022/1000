import type { GameVariant, VariantMode } from "@road-party/shared";

const base = {
  allowTeams: false,
  allowSpecialCards: false,
  allowWeatherEvents: false,
  allowRandomEvents: false,
  deckMultipliers: {
    distance: 1,
    attack: 1,
    defense: 1,
    special: 1,
  },
} satisfies Pick<
  GameVariant,
  | "allowTeams"
  | "allowSpecialCards"
  | "allowWeatherEvents"
  | "allowRandomEvents"
  | "deckMultipliers"
>;

export const variants: Record<VariantMode, GameVariant> = {
  classic: {
    ...base,
    mode: "classic",
    minPlayers: 2,
    maxPlayers: 4,
    startingCards: 6,
    targetDistance: 1000,
  },
  chaos: {
    ...base,
    mode: "chaos",
    minPlayers: 4,
    maxPlayers: 8,
    startingCards: 7,
    targetDistance: 1200,
    allowSpecialCards: true,
    allowRandomEvents: true,
    deckMultipliers: { distance: 1, attack: 2, defense: 1, special: 2 },
  },
  turbo: {
    ...base,
    mode: "turbo",
    minPlayers: 2,
    maxPlayers: 6,
    startingCards: 5,
    targetDistance: 600,
    allowSpecialCards: true,
    turnTimerSeconds: 25,
    deckMultipliers: { distance: 2, attack: 1, defense: 1, special: 1 },
  },
  weather: {
    ...base,
    mode: "weather",
    minPlayers: 2,
    maxPlayers: 6,
    startingCards: 6,
    targetDistance: 1000,
    allowSpecialCards: true,
    allowWeatherEvents: true,
    deckMultipliers: { distance: 1, attack: 1, defense: 1, special: 2 },
  },
  custom: {
    ...base,
    mode: "custom",
    minPlayers: 2,
    maxPlayers: 8,
    startingCards: 6,
    targetDistance: 1000,
    allowSpecialCards: true,
  },
};

export function resolveVariant(mode: VariantMode = "classic"): GameVariant {
  return variants[mode];
}
