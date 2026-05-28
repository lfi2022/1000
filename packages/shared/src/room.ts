import type { GameVariant, PublicGameState, VariantMode } from "./game.js";
import type { PublicPlayer } from "./player.js";

export type RoomCode = string;

export type RoomPublicState = {
  id: string;
  code: RoomCode;
  players: PublicPlayer[];
  variant: GameVariant;
  phase: PublicGameState["phase"];
  createdAt: number;
};

export type CreateRoomPayload = {
  hostName?: string;
  variantMode?: VariantMode;
};

export type CreateRoomResponse =
  | { ok: true; roomCode: RoomCode; room: RoomPublicState }
  | { ok: false; error: string };

export type JoinRoomPayload = {
  roomCode: RoomCode;
  name: string;
  playerToken?: string | undefined;
};

export type JoinRoomResponse =
  | { ok: true; room: RoomPublicState; playerId: string; playerToken: string }
  | { ok: false; error: string };

export type StartGamePayload = {
  roomCode: RoomCode;
};

export type AddBotPayload = {
  roomCode: RoomCode;
  count?: number;
};

export type PlayerReadyPayload = {
  roomCode: RoomCode;
  playerId: string;
  ready: boolean;
};

export type PlayerReactionPayload = {
  roomCode: RoomCode;
  playerId: string;
  reaction: "thumbs-up" | "thinking" | "oops";
};
