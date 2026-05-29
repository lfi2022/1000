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

  return dealNewGame(state, seed);
}

export function restartGame(state: GameState, seed = Date.now()): { state: GameState; events: GameEvent[] } {
  if (state.phase !== "ended") return reject(state, undefined, "La partie n'est pas terminee.");
  return dealNewGame({ ...state, phase: "lobby", winnerId: undefined, pendingCounter: undefined }, seed);
}

function dealNewGame(state: GameState, seed = Date.now()): { state: GameState; events: GameEvent[] } {
  if (state.players.length < state.variants.minPlayers) {
    return reject(state, undefined, `Il faut au moins ${state.variants.minPlayers} joueurs.`);
  }
  let deck = shuffleDeck(createDeck(state.variants), seed);
  const players = state.players.map((player) => {
    const hand = deck.slice(0, state.variants.startingCards);
    deck = deck.slice(state.variants.startingCards);
    return { ...player, hand, ready: true, distance: 0, status: ["stopped" as PlayerStatus], immunities: [] };
  });
  const started: GameEvent = { type: "game-started", at: Date.now() };
  const firstPlayer = players[0];
  if (!firstPlayer) return reject(state, undefined, "Aucun joueur disponible.");
  const drawn = drawForTurn({ ...state, players, deck }, firstPlayer.id);
  return {
    state: appendEvents(
      {
        ...state,
        players: drawn.state.players,
        deck: drawn.state.deck,
        discardPile: [],
        phase: "playing",
        currentPlayerId: firstPlayer.id,
        turnStartedAt: Date.now(),
        winnerId: undefined,
        pendingCounter: undefined,
      },
      [started, ...drawn.events],
    ),
    events: [started, ...drawn.events],
  };
}

export function applyAction(state: GameState, action: PlayerAction): { state: GameState; events: GameEvent[] } {
  if (state.phase !== "playing") return reject(state, action.playerId, "La partie n'est pas en cours.");
  const player = state.players.find((candidate) => candidate.id === action.playerId);
  if (!player) return reject(state, action.playerId, "Joueur inconnu.");

  if (state.pendingCounter) {
    if (action.type === "COUNTER_ATTACK") return counterAttack(state, player, action.cardId);
    if (action.type === "DECLINE_COUNTER") return declineCounter(state, player);
    return reject(state, action.playerId, "Une contre-attaque est en attente.");
  }

  if (state.currentPlayerId !== action.playerId) return reject(state, action.playerId, "Ce n'est pas ton tour.");

  if (action.type === "DISCARD_CARD") return discardCard(state, player, action.cardId);
  if (action.type === "COUNTER_ATTACK" || action.type === "DECLINE_COUNTER") {
    return reject(state, action.playerId, "Aucune contre-attaque n'est disponible.");
  }
  return playCard(state, player, action.cardId, action.targetPlayerId);
}

function drawForTurn(state: GameState, playerId: string): { state: GameState; events: GameEvent[] } {
  const player = state.players.find((candidate) => candidate.id === playerId);
  if (!player || player.hand.length >= state.variants.startingCards + 1) return { state, events: [] };
  const card = state.deck[0];
  if (!card) return { state, events: [] };
  const event: GameEvent = { type: "card-drawn", playerId: player.id, at: Date.now() };
  return {
    state: {
      ...state,
      deck: state.deck.slice(1),
      players: state.players.map((candidate) =>
        candidate.id === player.id ? { ...candidate, hand: [...candidate.hand, card] } : candidate,
      ),
    },
    events: [event],
  };
}

function discardCard(state: GameState, player: GamePlayer, cardId: string): { state: GameState; events: GameEvent[] } {
  const card = player.hand.find((candidate) => candidate.id === cardId);
  if (!card) return reject(state, player.id, "Carte introuvable dans ta main.");
  const event: GameEvent = { type: "card-discarded", playerId: player.id, card, at: Date.now() };
  const withoutCard = player.hand.filter((candidate) => candidate.id !== cardId);
  const updated = {
    ...state,
    discardPile: [card, ...state.discardPile],
    deck: [...state.deck, card],
    players: state.players.map((candidate) =>
      candidate.id === player.id ? { ...candidate, hand: withoutCard } : candidate,
    ),
  };
  const advanced = advanceTurn(updated, player.id);
  const events = [event, ...advanced.events];
  return { state: appendEvents(advanced.state, events), events };
}

function playCard(state: GameState, player: GamePlayer, cardId: string, targetPlayerId?: string): { state: GameState; events: GameEvent[] } {
  const card = player.hand.find((candidate) => candidate.id === cardId);
  if (!card) return reject(state, player.id, "Carte introuvable dans ta main.");
  if (card.type === "distance" && !canPlayDistance(player, card, state.weather)) {
    return reject(state, player.id, "Il faut jouer Ignition avant de poser des kilometres.");
  }
  if ((card.type === "distance" || card.type === "immunity") && wouldExceedTarget(player, card, state)) {
    return reject(state, player.id, "Il faut atteindre 1000 bornes exactement.");
  }
  const playableError = validatePlayableCard(player, card);
  if (playableError) return reject(state, player.id, playableError);
  if (card.type === "attack") {
    const attackError = validateAttackTarget(state, player.id, targetPlayerId, card.effect);
    if (attackError) return reject(state, player.id, attackError);
  }
  if (card.type === "attack") {
    const pending = createPendingCounter(state, player.id, card, targetPlayerId);
    if (pending) return pending;
  }
  let players = state.players.map((candidate) =>
    candidate.id === player.id ? { ...candidate, hand: candidate.hand.filter((item) => item.id !== cardId) } : candidate,
  );
  const actor = players.find((candidate) => candidate.id === player.id);
  if (!actor) return reject(state, player.id, "Joueur introuvable.");

  if (card.type === "distance") {
    players = players.map((candidate) =>
      candidate.id === player.id
        ? { ...candidate, distance: candidate.distance + (card.value ?? 0) }
        : candidate,
    );
  }
  if (card.type === "attack") {
    players = applyAttack(players, player.id, targetPlayerId, card.effect);
  }
  if (card.type === "defense") {
    players = players.map((candidate) =>
      candidate.id === player.id && card.effect
        ? { ...candidate, status: resolveDefenseStatus(candidate, card.effect as PlayerStatus) }
        : candidate,
    );
  }
  if (card.type === "immunity" && card.effect) {
    players = players.map((candidate) =>
      candidate.id === player.id
        ? {
            ...candidate,
            immunities: [...new Set([...candidate.immunities, card.effect as string])],
            status: candidate.status.filter((status) => !immunityProtectsEffect(card, status)),
            distance: candidate.distance + 100,
          }
        : candidate,
    );
  }
  const winner = players.find((candidate) => candidate.distance === state.variants.targetDistance);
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
  const advanced = advanceTurn(updated, player.id);
  const events = [played, ...advanced.events];
  return { state: appendEvents(advanced.state, events), events };
}

function createPendingCounter(
  state: GameState,
  attackerId: string,
  attackCard: Card,
  targetPlayerId: string | undefined,
): { state: GameState; events: GameEvent[] } | undefined {
  if (!targetPlayerId || !attackCard.effect) return undefined;
  const target = state.players.find((candidate) => candidate.id === targetPlayerId);
  if (!target || playerHasImmunity(target, attackCard.effect)) return undefined;
  const immunityCard = target.hand.find((card) => immunityProtectsEffect(card, attackCard.effect ?? ""));
  if (!immunityCard) return undefined;
  const played: GameEvent = { type: "card-played", playerId: attackerId, card: attackCard, targetPlayerId, at: Date.now() };
  const available: GameEvent = {
    type: "counter-available",
    playerId: targetPlayerId,
    attackerId,
    attackCard,
    immunityCardId: immunityCard.id,
    at: Date.now(),
  };
  const updated: GameState = {
    ...state,
    discardPile: [attackCard, ...state.discardPile],
    pendingCounter: {
      attackerId,
      targetPlayerId,
      attackCard,
      immunityCardId: immunityCard.id,
      effect: attackCard.effect,
    },
    players: state.players.map((candidate) =>
      candidate.id === attackerId
        ? { ...candidate, hand: candidate.hand.filter((card) => card.id !== attackCard.id) }
        : candidate,
    ),
  };
  const events = [played, available];
  return { state: appendEvents(updated, events), events };
}

function counterAttack(state: GameState, player: GamePlayer, cardId: string): { state: GameState; events: GameEvent[] } {
  const pending = state.pendingCounter;
  if (!pending) return reject(state, player.id, "Aucune contre-attaque n'est disponible.");
  if (pending.targetPlayerId !== player.id) return reject(state, player.id, "Cette contre-attaque ne t'est pas destinee.");
  if (pending.immunityCardId !== cardId) return reject(state, player.id, "Cette carte ne contre pas l'attaque.");
  const immunityCard = player.hand.find((card) => card.id === cardId);
  if (!immunityCard || !immunityProtectsEffect(immunityCard, pending.effect)) {
    return reject(state, player.id, "Atout introuvable dans ta main.");
  }
  const players = state.players.map((candidate) =>
    candidate.id === player.id
      ? {
          ...candidate,
          hand: candidate.hand.filter((card) => card.id !== cardId),
          immunities: [...new Set([...candidate.immunities, immunityCard.effect as string])],
          status: candidate.status.filter((status) => !immunityProtectsEffect(immunityCard, status)),
          distance: candidate.distance + 300,
        }
      : candidate,
  );
  const refilled = refillPlayerToStartingCards({ ...state, players, pendingCounter: undefined }, player.id);
  const counterPlayed: GameEvent = {
    type: "counter-played",
    playerId: player.id,
    attackerId: pending.attackerId,
    attackCard: pending.attackCard,
    immunityCard,
    at: Date.now(),
  };
  const winner = refilled.state.players.find((candidate) => candidate.distance >= state.variants.targetDistance);
  if (winner) {
    const ended: GameEvent = { type: "game-ended", winnerId: winner.id, at: Date.now() };
    const events = [counterPlayed, ...refilled.events, ended];
    return { state: appendEvents({ ...refilled.state, winnerId: winner.id, phase: "ended" }, events), events };
  }
  const advanced = advanceTurn(refilled.state, pending.attackerId);
  const events = [counterPlayed, ...refilled.events, ...advanced.events];
  return { state: appendEvents(advanced.state, events), events };
}

function declineCounter(state: GameState, player: GamePlayer): { state: GameState; events: GameEvent[] } {
  const pending = state.pendingCounter;
  if (!pending) return reject(state, player.id, "Aucune contre-attaque n'est disponible.");
  if (pending.targetPlayerId !== player.id) return reject(state, player.id, "Cette contre-attaque ne t'est pas destinee.");
  const declined: GameEvent = {
    type: "counter-declined",
    playerId: player.id,
    attackerId: pending.attackerId,
    attackCard: pending.attackCard,
    at: Date.now(),
  };
  const players = applyAttack(state.players, pending.attackerId, pending.targetPlayerId, pending.effect);
  const advanced = advanceTurn({ ...state, players, pendingCounter: undefined }, pending.attackerId);
  const events = [declined, ...advanced.events];
  return { state: appendEvents(advanced.state, events), events };
}

function refillPlayerToStartingCards(state: GameState, playerId: string): { state: GameState; events: GameEvent[] } {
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

function applyAttack(players: GamePlayer[], playerId: string, targetPlayerId: string | undefined, effect: string | undefined): GamePlayer[] {
  if (!targetPlayerId || !effect) return players;
  return players.map((candidate) => {
    if (candidate.id !== targetPlayerId || candidate.id === playerId || playerHasImmunity(candidate, effect)) return candidate;
    return { ...candidate, status: [...new Set([...candidate.status, effect as PlayerStatus])] };
  });
}

function wouldExceedTarget(player: GamePlayer, card: Card, state: GameState): boolean {
  const value = card.type === "distance" ? card.value ?? 0 : card.type === "immunity" ? 100 : 0;
  return value > 0 && player.distance + value > state.variants.targetDistance;
}

function playerHasImmunity(player: GamePlayer, effect: string): boolean {
  return player.immunities.some((immunity) => immunityProtectsEffect({ type: "immunity", effect: immunity }, effect));
}

function immunityProtectsEffect(card: Pick<Card, "type" | "effect">, effect: string): boolean {
  if (card.type !== "immunity" || !card.effect) return false;
  if (card.effect === effect) return true;
  return card.effect === "stopped" && effect === "speed-limited";
}

function validatePlayableCard(player: GamePlayer, card: Card): string | undefined {
  const blockingStatuses = player.status.filter((status) => status !== "speed-limited");
  const repairsCurrentStatus = card.effect ? player.status.includes(card.effect as PlayerStatus) : false;

  if (card.type === "immunity" && card.effect && player.immunities.includes(card.effect)) {
    return "Cette protection est deja active.";
  }
  if (card.type === "immunity") return undefined;
  if (card.type === "attack") return undefined;
  if (blockingStatuses.length > 0 && !repairsCurrentStatus) {
    return "Tu dois reparer ta panne ou defausser une carte.";
  }
  if (card.type === "defense" && !repairsCurrentStatus) {
    return "Cette carte ne sert pas maintenant. Defausse-la si tu veux t'en debarrasser.";
  }
  return undefined;
}

function resolveDefenseStatus(player: GamePlayer, effect: PlayerStatus): PlayerStatus[] {
  return player.status.filter((status) => status !== effect);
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
  if (playerHasImmunity(target, effect)) return "La cible est protegee contre cette attaque.";
  if (target.status.includes(effect as PlayerStatus)) return "La cible subit deja cette attaque.";
  return undefined;
}

function canPlayDistance(player: GamePlayer, card: Card, weather: WeatherEvent): boolean {
  if (player.status.includes("stopped") && !playerHasImmunity(player, "stopped")) return false;
  if (player.status.some((status) => status !== "speed-limited")) return false;
  if (player.status.includes("speed-limited") && !playerHasImmunity(player, "speed-limited") && (card.value ?? 0) > 50) return false;
  if (weather === "fog" && (card.value ?? 0) > 75) return false;
  if (weather === "ice" && (card.value ?? 0) > 50) return false;
  return true;
}

function advanceTurn(state: GameState, playerId: string): { state: GameState; events: GameEvent[] } {
  const currentIndex = state.players.findIndex((player) => player.id === playerId);
  const nextIndex = (currentIndex + state.direction + state.players.length) % state.players.length;
  const nextPlayer = state.players[nextIndex];
  if (!nextPlayer) return reject(state, playerId, "Impossible de trouver le joueur suivant.");
  const ended: GameEvent = { type: "turn-ended", playerId, nextPlayerId: nextPlayer.id, at: Date.now() };
  const nextTurn = {
    ...state,
    currentPlayerId: nextPlayer.id,
    turnStartedAt: Date.now(),
  };
  const drawn = drawForTurn(nextTurn, nextPlayer.id);
  return { state: drawn.state, events: [ended, ...drawn.events] };
}

function reject(state: GameState, playerId: string | undefined, reason: string): { state: GameState; events: GameEvent[] } {
  const event: GameEvent = { type: "action-rejected", playerId, reason, at: Date.now() };
  return { state: appendEvent(state, event), events: [event] };
}

function appendEvent(state: GameState, event: GameEvent): GameState {
  return { ...state, log: [event, ...state.log].slice(0, 30) };
}

function appendEvents(state: GameState, events: GameEvent[]): GameState {
  return { ...state, log: [...events, ...state.log].slice(0, 30) };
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
    pendingCounter: state.pendingCounter,
    log: state.log,
  };
}

export function toPrivatePlayerState(state: GameState, playerId: string): PrivatePlayerState | undefined {
  const player = state.players.find((candidate) => candidate.id === playerId);
  if (!player) return undefined;
  return {
    playerId,
    hand: player.hand,
    canAct: state.phase === "playing" && state.currentPlayerId === playerId && !state.pendingCounter,
    canCounter: state.phase === "playing" && state.pendingCounter?.targetPlayerId === playerId,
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
