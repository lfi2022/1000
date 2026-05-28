import type {
  Card,
  GameEvent,
  GamePlayer,
  GameState,
  PlayerAction,
  PlayerStatus,
  PrivatePlayerState,
  PublicGameState,
  PublicPlayer,
  RoomPublicState,
  VariantMode,
  WeatherEvent,
} from "@road-party/shared";
import { randomUUID } from "node:crypto";
import { createDeck, shuffleDeck } from "./cards/deck.js";
import { resolveVariant } from "./variants/index.js";

const weatherCycle: WeatherEvent[] = ["clear", "rain", "fog", "snow", "ice", "roadworks", "traffic"];

export function createInitialGameState(roomCode: string, mode: VariantMode = "classic"): GameState {
  return {
    id: randomUUID(),
    roomCode,
    players: [],
    deck: [],
    discardPile: [],
    direction: 1,
    phase: "lobby",
    variants: resolveVariant(mode),
    weather: "clear",
    hasDrawnThisTurn: false,
    log: [{ type: "room-created", roomCode, at: Date.now() }],
  };
}

export function addPlayer(
  state: GameState,
  name: string,
  token: string = randomUUID(),
  isBot = false,
): { state: GameState; player: GamePlayer } {
  if (state.players.length >= state.variants.maxPlayers) {
    throw new Error("Le salon est complet.");
  }
  const existing = state.players.find((player) => player.token === token);
  if (existing) {
    const players = state.players.map((player) =>
      player.id === existing.id ? { ...player, connected: true, name } : player,
    );
    return { state: { ...state, players }, player: { ...existing, connected: true, name } };
  }
  const player: GamePlayer = {
    id: randomUUID(),
    name,
    hand: [],
    distance: 0,
    status: [],
    immunities: [],
    connected: true,
    ready: false,
    score: 0,
    token,
    isBot,
  };
  return {
    state: appendEvent({ ...state, players: [...state.players, player] }, { type: "player-joined", playerId: player.id, name, at: Date.now() }),
    player,
  };
}

export function markDisconnected(state: GameState, playerId: string): GameState {
  return appendEvent(
    {
      ...state,
      players: state.players.map((player) => (player.id === playerId ? { ...player, connected: false } : player)),
    },
    { type: "player-left", playerId, at: Date.now() },
  );
}

export function setReady(state: GameState, playerId: string, ready: boolean): GameState {
  return {
    ...state,
    players: state.players.map((player) => (player.id === playerId ? { ...player, ready } : player)),
  };
}

export function startGame(state: GameState, seed = Date.now()): { state: GameState; events: GameEvent[] } {
  if (state.players.length < state.variants.minPlayers) {
    return reject(state, undefined, `Il faut au moins ${state.variants.minPlayers} joueurs.`);
  }
  if (state.phase !== "lobby") {
    return reject(state, undefined, "La partie a déjà commencé.");
  }

  let deck = shuffleDeck(createDeck(state.variants), seed);
  const players = state.players.map((player) => {
    const hand = deck.slice(0, state.variants.startingCards);
    deck = deck.slice(state.variants.startingCards);
    return { ...player, hand, ready: true, status: ["stopped" as PlayerStatus] };
  });
  const started: GameEvent = { type: "game-started", at: Date.now() };
  return {
    state: appendEvent(
      {
        ...state,
        players,
        deck,
        phase: "playing",
        currentPlayerId: players[0]?.id,
        turnStartedAt: Date.now(),
        hasDrawnThisTurn: false,
      },
      started,
    ),
    events: [started],
  };
}

export function applyAction(state: GameState, action: PlayerAction): { state: GameState; events: GameEvent[] } {
  if (state.phase !== "playing") return reject(state, action.playerId, "La partie n'est pas en cours.");
  const player = state.players.find((candidate) => candidate.id === action.playerId);
  if (!player) return reject(state, action.playerId, "Joueur inconnu.");
  if (state.currentPlayerId !== action.playerId) return reject(state, action.playerId, "Ce n'est pas ton tour.");

  if (action.type === "DRAW_CARD") return drawCard(state, player);
  if (action.type === "DISCARD_CARD") return discardCard(state, player, action.cardId);
  if (action.type === "END_TURN") return endTurn(state, player.id);
  return playCard(state, player, action.cardId, action.targetPlayerId);
}

function drawCard(state: GameState, player: GamePlayer): { state: GameState; events: GameEvent[] } {
  if (state.hasDrawnThisTurn) return reject(state, player.id, "Tu as deja pioche ce tour.");
  if (player.hand.length >= state.variants.startingCards + 1) {
    return reject(state, player.id, "Ta main est deja pleine pour ce tour.");
  }
  const card = state.deck[0];
  if (!card) return reject(state, player.id, "La pioche est vide.");
  const event: GameEvent = { type: "card-drawn", playerId: player.id, at: Date.now() };
  return {
    state: appendEvent(
      {
        ...state,
        deck: state.deck.slice(1),
        hasDrawnThisTurn: true,
        players: state.players.map((candidate) =>
          candidate.id === player.id ? { ...candidate, hand: [...candidate.hand, card] } : candidate,
        ),
      },
      event,
    ),
    events: [event],
  };
}

function discardCard(state: GameState, player: GamePlayer, cardId: string): { state: GameState; events: GameEvent[] } {
  if (!state.hasDrawnThisTurn && state.deck.length > 0) return reject(state, player.id, "Tu dois piocher avant de jouer.");
  const card = player.hand.find((candidate) => candidate.id === cardId);
  if (!card) return reject(state, player.id, "Carte introuvable dans ta main.");
  const event: GameEvent = { type: "card-discarded", playerId: player.id, card, at: Date.now() };
  const withoutCard = player.hand.filter((candidate) => candidate.id !== cardId);
  const updated = {
    ...state,
    discardPile: [card, ...state.discardPile],
    players: state.players.map((candidate) =>
      candidate.id === player.id ? { ...candidate, hand: withoutCard } : candidate,
    ),
  };
  const refilled = refillHand(updated, player.id);
  return { state: appendEvents(refilled.state, [event, ...refilled.events]), events: [event, ...refilled.events] };
}

function playCard(state: GameState, player: GamePlayer, cardId: string, targetPlayerId?: string): { state: GameState; events: GameEvent[] } {
  if (!state.hasDrawnThisTurn && state.deck.length > 0) return reject(state, player.id, "Tu dois piocher avant de jouer.");
  const card = player.hand.find((candidate) => candidate.id === cardId);
  if (!card) return reject(state, player.id, "Carte introuvable dans ta main.");
  if (card.type === "distance" && !canPlayDistance(player, card, state.weather)) {
    return reject(state, player.id, "Il faut jouer Deviation avant de poser des kilometres.");
  }
  if (card.type === "attack") {
    const attackError = validateAttackTarget(state, player.id, targetPlayerId, card.effect);
    if (attackError) return reject(state, player.id, attackError);
  }
  if (card.type === "special" && !state.variants.allowSpecialCards) return reject(state, player.id, "Les cartes spéciales sont désactivées.");

  let players = state.players.map((candidate) =>
    candidate.id === player.id ? { ...candidate, hand: candidate.hand.filter((item) => item.id !== cardId) } : candidate,
  );
  const actor = players.find((candidate) => candidate.id === player.id);
  if (!actor) return reject(state, player.id, "Joueur introuvable.");

  if (card.type === "distance") {
    players = players.map((candidate) =>
      candidate.id === player.id
        ? { ...candidate, distance: Math.min(state.variants.targetDistance, candidate.distance + (card.value ?? 0)) }
        : candidate,
    );
  }
  if (card.type === "attack") {
    players = applyAttack(players, player.id, targetPlayerId, card.effect);
  }
  if (card.type === "defense") {
    players = players.map((candidate) =>
      candidate.id === player.id ? { ...candidate, status: candidate.status.filter((status) => status !== card.effect) } : candidate,
    );
  }
  if (card.type === "immunity" && card.effect) {
    players = players.map((candidate) =>
      candidate.id === player.id
        ? {
            ...candidate,
            immunities: [...new Set([...candidate.immunities, card.effect as string])],
            status: candidate.status.filter((status) => status !== card.effect),
          }
        : candidate,
    );
  }
  if (card.type === "special") {
    players = applySpecial(players, player.id, card, state.discardPile);
  }

  const winner = players.find((candidate) => candidate.distance >= state.variants.targetDistance);
  const played: GameEvent = { type: "card-played", playerId: player.id, card, targetPlayerId, at: Date.now() };
  const updated: GameState = {
    ...state,
    players,
    discardPile: [card, ...state.discardPile],
    winnerId: winner?.id,
    phase: winner ? "ended" : state.phase,
  };
  if (winner) {
    const events = [played, { type: "game-ended", winnerId: winner.id, at: Date.now() } satisfies GameEvent];
    return { state: appendEvents(updated, events), events };
  }
  const refilled = refillHand(updated, player.id);
  const events = [played, ...refilled.events];
  return { state: appendEvents(refilled.state, events), events };
}

function applyAttack(players: GamePlayer[], playerId: string, targetPlayerId: string | undefined, effect: string | undefined): GamePlayer[] {
  if (!targetPlayerId || !effect) return players;
  return players.map((candidate) => {
    if (candidate.id !== targetPlayerId || candidate.id === playerId || candidate.immunities.includes(effect)) return candidate;
    return { ...candidate, status: [...new Set([...candidate.status, effect as PlayerStatus])] };
  });
}

function validateAttackTarget(
  state: GameState,
  playerId: string,
  targetPlayerId: string | undefined,
  effect: string | undefined,
): string | undefined {
  if (!targetPlayerId) return "Une attaque demande une cible.";
  if (targetPlayerId === playerId) return "Tu ne peux pas te cibler toi-meme.";
  if (!effect) return "Cette attaque est invalide.";
  const target = state.players.find((candidate) => candidate.id === targetPlayerId);
  if (!target) return "Cible introuvable.";
  if (target.immunities.includes(effect)) return "La cible est protegee contre cette attaque.";
  if (target.status.includes(effect as PlayerStatus)) return "La cible subit deja cette attaque.";
  return undefined;
}

function applySpecial(players: GamePlayer[], playerId: string, card: Card, discardPile: Card[]): GamePlayer[] {
  if (card.effect === "clear-status") {
    return players.map((candidate) =>
      candidate.id === playerId
        ? { ...candidate, status: candidate.status.filter((status) => status === "stopped" || status === "speed-limited") }
        : candidate,
    );
  }
  if (card.effect === "nitro") {
    return players.map((candidate) => (candidate.id === playerId ? { ...candidate, distance: candidate.distance + 150 } : candidate));
  }
  if (card.effect === "toll") {
    return players.map((candidate) =>
      candidate.id === playerId || candidate.hand.length === 0 ? candidate : { ...candidate, hand: candidate.hand.slice(1) },
    );
  }
  if (card.effect === "gps" && discardPile[0]) {
    return players.map((candidate) =>
      candidate.id === playerId ? { ...candidate, hand: [...candidate.hand, discardPile[0] as Card] } : candidate,
    );
  }
  return players;
}

function canPlayDistance(player: GamePlayer, card: Card, weather: WeatherEvent): boolean {
  if (player.status.includes("stopped") && !player.immunities.includes("stopped")) return false;
  if (player.status.some((status) => status !== "speed-limited")) return false;
  if (player.status.includes("speed-limited") && (card.value ?? 0) > 50) return false;
  if (weather === "fog" && (card.value ?? 0) > 75) return false;
  if (weather === "ice" && (card.value ?? 0) > 50) return false;
  return true;
}

function endTurn(state: GameState, playerId: string): { state: GameState; events: GameEvent[] } {
  const currentIndex = state.players.findIndex((player) => player.id === playerId);
  const nextIndex = (currentIndex + state.direction + state.players.length) % state.players.length;
  const nextPlayer = state.players[nextIndex];
  if (!nextPlayer) return reject(state, playerId, "Impossible de trouver le joueur suivant.");
  const events: GameEvent[] = [{ type: "turn-ended", playerId, nextPlayerId: nextPlayer.id, at: Date.now() }];
  let weather = state.weather;
  if (state.variants.allowWeatherEvents && Math.random() < 0.25) {
    weather = weatherCycle[Math.floor(Math.random() * weatherCycle.length)] ?? "clear";
    events.push({ type: "weather-changed", weather, at: Date.now() });
  }
  return {
    state: appendEvents({ ...state, currentPlayerId: nextPlayer.id, turnStartedAt: Date.now(), weather, hasDrawnThisTurn: false }, events),
    events,
  };
}

function refillHand(state: GameState, playerId: string): { state: GameState; events: GameEvent[] } {
  let deck = state.deck;
  const events: GameEvent[] = [];
  const players = state.players.map((player) => {
    if (player.id !== playerId) return player;
    const hand = [...player.hand];
    while (hand.length < state.variants.startingCards && deck.length > 0) {
      const card = deck[0];
      if (!card) break;
      hand.push(card);
      deck = deck.slice(1);
      events.push({ type: "card-drawn", playerId, at: Date.now() });
    }
    return { ...player, hand };
  });
  return { state: { ...state, deck, players }, events };
}

function reject(state: GameState, playerId: string | undefined, reason: string): { state: GameState; events: GameEvent[] } {
  const event: GameEvent = { type: "action-rejected", playerId, reason, at: Date.now() };
  return { state: appendEvent(state, event), events: [event] };
}

function appendEvent(state: GameState, event: GameEvent): GameState {
  return { ...state, log: [event, ...state.log].slice(0, 30) };
}

function appendEvents(state: GameState, events: GameEvent[]): GameState {
  return { ...state, log: [...events.reverse(), ...state.log].slice(0, 30) };
}

function toPublicPlayer(player: GamePlayer): PublicPlayer {
  return {
    id: player.id,
    name: player.name,
    connected: player.connected,
    ready: player.ready,
    distance: player.distance,
    handCount: player.hand.length,
    status: player.status,
    immunities: player.immunities,
    score: player.score,
    isBot: player.isBot,
  };
}

export function toPublicGameState(state: GameState): PublicGameState {
  return {
    id: state.id,
    roomCode: state.roomCode,
    phase: state.phase,
    players: state.players.map(toPublicPlayer),
    discardTop: state.discardPile[0],
    deckCount: state.deck.length,
    currentPlayerId: state.currentPlayerId,
    direction: state.direction,
    variants: state.variants,
    winnerId: state.winnerId,
    weather: state.weather,
    log: state.log,
  };
}

export function toPrivatePlayerState(state: GameState, playerId: string): PrivatePlayerState | undefined {
  const player = state.players.find((candidate) => candidate.id === playerId);
  if (!player) return undefined;
  return {
    playerId,
    hand: player.hand,
    canAct: state.phase === "playing" && state.currentPlayerId === playerId,
    token: player.token,
  };
}

export function toRoomPublicState(state: GameState): RoomPublicState {
  return {
    id: state.id,
    code: state.roomCode,
    players: state.players.map(toPublicPlayer),
    variant: state.variants,
    phase: state.phase,
    createdAt: Number(state.id.slice(0, 8)) || Date.now(),
  };
}
