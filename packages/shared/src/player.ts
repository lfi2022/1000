export type PlayerId = string;

export type PlayerStatus = "stopped" | "speed-limited" | "flat-tire" | "out-of-fuel" | "accident";

export type PublicPlayer = {
  id: PlayerId;
  name: string;
  connected: boolean;
  ready: boolean;
  distance: number;
  handCount: number;
  status: PlayerStatus[];
  immunities: string[];
  score: number;
  isBot: boolean;
};

export type PrivatePlayerState = {
  playerId: PlayerId;
  hand: Card[];
  canAct: boolean;
  canCounter: boolean;
  token: string;
};

export type CardType = "distance" | "attack" | "defense" | "immunity";

export type LocaleCode = "fr" | "en";

export type LocalizedCardText = {
  name: string;
  description: string;
};

export type Card = {
  id: string;
  code: string;
  name: string;
  type: CardType;
  value?: number | undefined;
  effect?: string | undefined;
  description: string;
  asset: string;
  i18n?: Partial<Record<LocaleCode, LocalizedCardText>> | undefined;
};
