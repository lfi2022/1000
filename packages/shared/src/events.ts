import type { GameEvent, PlayerAction, PublicGameState } from "./game.js";
import type {
  CreateRoomPayload,
  CreateRoomResponse,
  JoinRoomPayload,
  JoinRoomResponse,
  AddBotPayload,
  PlayerReadyPayload,
  PlayerReactionPayload,
  RoomPublicState,
  StartGamePayload,
} from "./room.js";
import type { PrivatePlayerState } from "./player.js";

export type PlayerActionPayload = {
  roomCode: string;
  action: PlayerAction;
};

export type ErrorPayload = {
  message: string;
  code?: string;
};

export type ClientToServerEvents = {
  "room:create": (
    payload: CreateRoomPayload,
    callback: (response: CreateRoomResponse) => void,
  ) => void;
  "room:join": (payload: JoinRoomPayload, callback: (response: JoinRoomResponse) => void) => void;
  "game:start": (payload: StartGamePayload) => void;
  "game:restart": (payload: StartGamePayload) => void;
  "room:add-bot": (payload: AddBotPayload) => void;
  "game:action": (payload: PlayerActionPayload) => void;
  "player:ready": (payload: PlayerReadyPayload) => void;
  "player:reaction": (payload: PlayerReactionPayload) => void;
};

export type ServerToClientEvents = {
  "room:updated": (payload: RoomPublicState) => void;
  "game:state": (payload: PublicGameState) => void;
  "game:private-state": (payload: PrivatePlayerState) => void;
  "game:event": (payload: GameEvent) => void;
  "error:message": (payload: ErrorPayload) => void;
};

export type InterServerEvents = Record<string, never>;

export type SocketData = {
  roomCode?: string;
  playerId?: string;
  isHost?: boolean;
};
