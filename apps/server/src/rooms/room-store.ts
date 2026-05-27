import {
  addPlayer,
  applyAction,
  createInitialGameState,
  markDisconnected,
  setReady,
  startGame,
  toPrivatePlayerState,
  toPublicGameState,
  toRoomPublicState,
} from "@road-party/game-core";
import type {
  GameEvent,
  GameState,
  PlayerAction,
  PrivatePlayerState,
  PublicGameState,
  RoomPublicState,
  VariantMode,
} from "@road-party/shared";
import { createRoomCode } from "./code.js";

export type RoomMutationResult = {
  state: GameState;
  events: GameEvent[];
};

export class RoomStore {
  private readonly rooms = new Map<string, GameState>();

  createRoom(mode: VariantMode = "classic"): RoomPublicState {
    const code = createRoomCode(new Set(this.rooms.keys()));
    const state = createInitialGameState(code, mode);
    this.rooms.set(code, state);
    return toRoomPublicState(state);
  }

  joinRoom(roomCode: string, name: string, token?: string): { room: RoomPublicState; playerId: string; playerToken: string } {
    const state = this.requireRoom(roomCode);
    const result = addPlayer(state, name.trim().slice(0, 24), token);
    this.rooms.set(roomCode, result.state);
    return { room: toRoomPublicState(result.state), playerId: result.player.id, playerToken: result.player.token };
  }

  setPlayerReady(roomCode: string, playerId: string, ready: boolean): RoomPublicState {
    const state = setReady(this.requireRoom(roomCode), playerId, ready);
    this.rooms.set(roomCode, state);
    return toRoomPublicState(state);
  }

  disconnect(roomCode: string, playerId: string): RoomPublicState {
    const state = markDisconnected(this.requireRoom(roomCode), playerId);
    this.rooms.set(roomCode, state);
    return toRoomPublicState(state);
  }

  start(roomCode: string): RoomMutationResult {
    const result = startGame(this.requireRoom(roomCode));
    this.rooms.set(roomCode, result.state);
    return result;
  }

  apply(roomCode: string, action: PlayerAction): RoomMutationResult {
    const result = applyAction(this.requireRoom(roomCode), action);
    this.rooms.set(roomCode, result.state);
    return result;
  }

  room(roomCode: string): RoomPublicState {
    return toRoomPublicState(this.requireRoom(roomCode));
  }

  publicGame(roomCode: string): PublicGameState {
    return toPublicGameState(this.requireRoom(roomCode));
  }

  privatePlayer(roomCode: string, playerId: string): PrivatePlayerState | undefined {
    return toPrivatePlayerState(this.requireRoom(roomCode), playerId);
  }

  players(roomCode: string): { id: string; token: string }[] {
    return this.requireRoom(roomCode).players.map((player) => ({ id: player.id, token: player.token }));
  }

  has(roomCode: string): boolean {
    return this.rooms.has(roomCode);
  }

  private requireRoom(roomCode: string): GameState {
    const state = this.rooms.get(roomCode.toUpperCase());
    if (!state) throw new Error("Salon introuvable.");
    return state;
  }
}

