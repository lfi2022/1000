import {
  addPlayer,
  applyAction,
  createInitialGameState,
  markDisconnected,
  restartGame,
  setReady,
  startGame,
  toPrivatePlayerState,
  toPublicGameState,
  toRoomPublicState,
} from "@road-party/game-core";
import type {
  Card,
  GameEvent,
  GameState,
  PlayerAction,
  PlayerStatus,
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

  addBot(roomCode: string): RoomPublicState {
    const state = this.requireRoom(roomCode);
    const botNumber = state.players.filter((player) => player.isBot).length + 1;
    const result = addPlayer(state, `IA ${botNumber}`, `bot-${roomCode}-${botNumber}-${Date.now()}`, true);
    const readyState = setReady(result.state, result.player.id, true);
    this.rooms.set(roomCode, readyState);
    return toRoomPublicState(readyState);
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
    return this.runBotTurns(roomCode, result.events);
  }

  restart(roomCode: string): RoomMutationResult {
    const result = restartGame(this.requireRoom(roomCode));
    this.rooms.set(roomCode, result.state);
    return this.runBotTurns(roomCode, result.events);
  }

  apply(roomCode: string, action: PlayerAction): RoomMutationResult {
    const result = applyAction(this.requireRoom(roomCode), action);
    this.rooms.set(roomCode, result.state);
    return this.runBotTurns(roomCode, result.events);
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

  private runBotTurns(roomCode: string, initialEvents: GameEvent[]): RoomMutationResult {
    let state = this.requireRoom(roomCode);
    const events = [...initialEvents];

    for (let guard = 0; guard < 24; guard += 1) {
      if (state.phase !== "playing" || !state.currentPlayerId) break;
      if (state.pendingCounter) {
        const targetBot = state.players.find((player) => player.id === state.pendingCounter?.targetPlayerId && player.isBot);
        if (!targetBot) break;
        const result = applyAction(state, {
          type: "COUNTER_ATTACK",
          playerId: targetBot.id,
          cardId: state.pendingCounter.immunityCardId,
        });
        state = result.state;
        events.push(...result.events);
        this.rooms.set(roomCode, state);
        continue;
      }
      const bot = state.players.find((player) => player.id === state.currentPlayerId && player.isBot);
      if (!bot) break;
      if (bot.hand.length === 0) break;

      const playable = chooseBotCard(bot, state);
      const target = playable?.type === "attack" ? chooseBotTarget(bot, state, playable.effect) : undefined;
      const action: PlayerAction =
        playable && (playable.type !== "attack" || target)
          ? { type: "PLAY_CARD", playerId: bot.id, cardId: playable.id, targetPlayerId: target?.id }
          : { type: "DISCARD_CARD", playerId: bot.id, cardId: bot.hand[0]?.id ?? "" };
      const result = applyAction(state, action);
      state = result.state;
      events.push(...result.events);
      this.rooms.set(roomCode, state);
    }

    this.rooms.set(roomCode, state);
    return { state, events };
  }
}

function chooseBotCard(bot: GameState["players"][number], state: GameState) {
  return (
    bot.hand.find((card) => canBotUseCard(bot, state, card) && card.type === "defense") ??
    bot.hand.find((card) => canBotUseCard(bot, state, card) && card.type === "immunity" && card.effect && bot.status.includes(card.effect as PlayerStatus)) ??
    bot.hand.find((card) => card.type === "distance" && canBotPlayDistance(bot, card.value ?? 0)) ??
    bot.hand.find((card) => canBotUseCard(bot, state, card) && card.type === "attack" && chooseBotTarget(bot, state, card.effect)) ??
    bot.hand.find((card) => canBotUseCard(bot, state, card) && card.type === "immunity")
  );
}

function canBotUseCard(bot: GameState["players"][number], state: GameState, card: Card): boolean {
  const repairsCurrentStatus = card.effect ? bot.status.includes(card.effect as PlayerStatus) : false;
  const isBlocked = bot.status.some((status) => status !== "speed-limited");
  if (card.type === "defense") return repairsCurrentStatus;
  if (card.type === "immunity" && card.effect && bot.immunities.includes(card.effect)) return false;
  if (card.type === "immunity") return true;
  if (card.type === "attack") return Boolean(chooseBotTarget(bot, state, card.effect));
  if (isBlocked && !repairsCurrentStatus) return false;
  if (card.type === "distance") return canBotPlayDistance(bot, card.value ?? 0);
  return true;
}

function chooseBotTarget(bot: GameState["players"][number], state: GameState, effect: string | undefined) {
  if (!effect) return undefined;
  return state.players.find((player) => player.id !== bot.id && !botTargetProtected(player, effect) && !player.status.includes(effect as never));
}

function botTargetProtected(player: GameState["players"][number], effect: string): boolean {
  return player.immunities.some((immunity) => immunity === effect || (immunity === "stopped" && effect === "speed-limited"));
}

function canBotPlayDistance(bot: GameState["players"][number], value: number) {
  if (bot.status.includes("stopped") && !botTargetProtected(bot, "stopped")) return false;
  if (bot.status.some((status) => status !== "speed-limited")) return false;
  if (bot.status.includes("speed-limited") && !botTargetProtected(bot, "speed-limited") && value > 50) return false;
  return true;
}
