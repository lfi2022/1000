import type { Card, PlayerId, PlayerStatus, PublicPlayer } from "./player.js";

export type VariantMode = "classic";

export type GameVariant = {
  mode: VariantMode;
  minPlayers: number;
  maxPlayers: number;
  startingCards: number;
  targetDistance: number;
  allowTeams: boolean;
  deckMultipliers: {
    distance: number;
    attack: number;
    defense: number;
  };
};

export type GamePhase = "lobby" | "playing" | "ended";

export type GamePlayer = {
  id: PlayerId;
  name: string;
  hand: Card[];
  distance: number;
  status: PlayerStatus[];
  immunities: string[];
  connected: boolean;
  ready: boolean;
  score: number;
  token: string;
  isBot: boolean;
};

export type PendingCounter = {
  attackerId: PlayerId;
  targetPlayerId: PlayerId;
  attackCard: Card;
  immunityCardId: string;
  effect: string;
};

export type WeatherEvent = "clear" | "rain" | "fog" | "snow" | "ice" | "roadworks" | "traffic";

export type GameState = {
  id: string;
  roomCode: string;
  players: GamePlayer[];
  deck: Card[];
  discardPile: Card[];
  currentPlayerId?: PlayerId | undefined;
  direction: 1 | -1;
  phase: GamePhase;
  variants: GameVariant;
  winnerId?: PlayerId | undefined;
  weather: WeatherEvent;
  turnStartedAt?: number | undefined;
  pendingCounter?: PendingCounter | undefined;
  log: GameEvent[];
};

export type PublicGameState = {
  id: string;
  roomCode: string;
  phase: GamePhase;
  players: PublicPlayer[];
  discardTop?: Card | undefined;
  deckCount: number;
  currentPlayerId?: PlayerId | undefined;
  direction: 1 | -1;
  variants: GameVariant;
  winnerId?: PlayerId | undefined;
  weather: WeatherEvent;
  pendingCounter?: PendingCounter | undefined;
  log: GameEvent[];
};

export type PlayerAction =
  | { type: "PLAY_CARD"; playerId: string; cardId: string; targetPlayerId?: string | undefined }
  | { type: "DISCARD_CARD"; playerId: string; cardId: string }
  | { type: "COUNTER_ATTACK"; playerId: string; cardId: string }
  | { type: "DECLINE_COUNTER"; playerId: string };

export type GameEvent =
  | { type: "room-created"; roomCode: string; at: number }
  | { type: "player-joined"; playerId: string; name: string; at: number }
  | { type: "player-left"; playerId: string; at: number }
  | { type: "game-started"; at: number }
  | { type: "card-played"; playerId: string; card: Card; targetPlayerId?: string | undefined; at: number }
  | { type: "card-drawn"; playerId: string; at: number }
  | { type: "card-discarded"; playerId: string; card: Card; at: number }
  | { type: "counter-available"; playerId: string; attackerId: string; attackCard: Card; immunityCardId: string; at: number }
  | { type: "counter-played"; playerId: string; attackerId: string; attackCard: Card; immunityCard: Card; at: number }
  | { type: "counter-declined"; playerId: string; attackerId: string; attackCard: Card; at: number }
  | { type: "turn-ended"; playerId: string; nextPlayerId: string; at: number }
  | { type: "weather-changed"; weather: WeatherEvent; at: number }
  | { type: "game-ended"; winnerId: string; at: number }
  | { type: "action-rejected"; playerId?: string | undefined; reason: string; at: number };
