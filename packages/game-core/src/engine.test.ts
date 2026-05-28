import assert from "node:assert/strict";
import test from "node:test";
import type { Card, GameState } from "@road-party/shared";
import { addPlayer, applyAction, createInitialGameState, startGame } from "./engine.js";
import { createDeck } from "./cards/deck.js";
import { resolveVariant } from "./variants/index.js";

const distanceCard: Card = {
  id: "distance-test",
  code: "distance-25",
  name: "25 km",
  type: "distance",
  value: 25,
  description: "test",
};

const greenLightCard: Card = {
  id: "green-test",
  code: "defense-go",
  name: "Feu vert",
  type: "defense",
  effect: "stopped",
  description: "test",
};

const fillerCard: Card = {
  id: "filler-test",
  code: "distance-50",
  name: "50 km",
  type: "distance",
  value: 50,
  description: "test",
};

const stopAttackCard: Card = {
  id: "attack-stop-test",
  code: "attack-stop",
  name: "Feu rouge",
  type: "attack",
  effect: "stopped",
  description: "test",
};

const speedAttackCard: Card = {
  id: "attack-speed-test",
  code: "attack-speed",
  name: "Limitation de vitesse",
  type: "attack",
  effect: "speed-limited",
  description: "test",
};

test("server-side rules deal private hands and reject out-of-turn actions", () => {
  let state = createInitialGameState("ABCD", "classic");
  state = addPlayer(state, "Alice").state;
  state = addPlayer(state, "Bob").state;
  const started = startGame(state, 42);
  assert.equal(started.state.phase, "playing");
  assert.equal(started.state.players[0]?.hand.length, 6);
  const bob = started.state.players[1];
  assert.ok(bob);
  const result = applyAction(started.state, { type: "DRAW_CARD", playerId: bob.id });
  assert.equal(result.events[0]?.type, "action-rejected");
});

test("players start stopped and cannot play distance before green light", () => {
  const state = preparedState([distanceCard], [fillerCard]);
  const alice = state.players[0];
  assert.ok(alice);
  assert.deepEqual(alice.status, ["stopped"]);

  const result = applyAction({ ...state, hasDrawnThisTurn: true }, { type: "PLAY_CARD", playerId: alice.id, cardId: distanceCard.id });
  assert.equal(result.events[0]?.type, "action-rejected");
  assert.match(result.events[0]?.type === "action-rejected" ? result.events[0].reason : "", /feu vert/i);
});

test("drawing then playing keeps the hand at the configured hand size", () => {
  const hand = [greenLightCard, fillerCard, { ...fillerCard, id: "filler-2" }, { ...fillerCard, id: "filler-3" }, { ...fillerCard, id: "filler-4" }, { ...fillerCard, id: "filler-5" }];
  const state = preparedState(hand, [{ ...fillerCard, id: "drawn" }]);
  const alice = state.players[0];
  assert.ok(alice);

  const drawn = applyAction(state, { type: "DRAW_CARD", playerId: alice.id });
  assert.equal(drawn.state.players[0]?.hand.length, 7);

  const played = applyAction(drawn.state, { type: "PLAY_CARD", playerId: alice.id, cardId: greenLightCard.id });
  assert.equal(played.state.players[0]?.status.includes("stopped"), false);
  assert.equal(played.state.players[0]?.hand.length, 6);
});

test("classic deck matches the original-style 106 card composition without specials", () => {
  const deck = createDeck(resolveVariant("classic"));
  assert.equal(deck.length, 106);
  assert.equal(deck.filter((card) => card.type === "special").length, 0);
  assert.equal(deck.filter((card) => card.code === "defense-go").length, 14);
  assert.equal(deck.filter((card) => card.code === "distance-100").length, 12);
});

test("special modes add special cards to the classic base", () => {
  const deck = createDeck(resolveVariant("chaos"));
  assert.ok(deck.some((card) => card.type === "special"));
});

test("a target can suffer different attacks but not the same attack twice", () => {
  const state = preparedState(
    [stopAttackCard, speedAttackCard, fillerCard, { ...fillerCard, id: "f2" }, { ...fillerCard, id: "f3" }, { ...fillerCard, id: "f4" }],
    [],
  );
  const alice = state.players[0];
  const bob = state.players[1];
  assert.ok(alice);
  assert.ok(bob);

  const base = {
    ...state,
    hasDrawnThisTurn: true,
    players: state.players.map((player) => (player.id === bob.id ? { ...player, status: [] } : player)),
  };
  const first = applyAction(base, { type: "PLAY_CARD", playerId: alice.id, cardId: stopAttackCard.id, targetPlayerId: bob.id });
  assert.equal(first.events[0]?.type, "card-played");
  assert.deepEqual(first.state.players.find((player) => player.id === bob.id)?.status, ["stopped"]);

  const second = applyAction(
    { ...first.state, hasDrawnThisTurn: true },
    { type: "PLAY_CARD", playerId: alice.id, cardId: speedAttackCard.id, targetPlayerId: bob.id },
  );
  assert.equal(second.events[0]?.type, "card-played");
  assert.deepEqual(second.state.players.find((player) => player.id === bob.id)?.status.sort(), ["speed-limited", "stopped"].sort());

  const duplicate = applyAction(
    {
      ...second.state,
      hasDrawnThisTurn: true,
      players: second.state.players.map((player) =>
        player.id === alice.id ? { ...player, hand: [{ ...stopAttackCard, id: "attack-stop-duplicate" }] } : player,
      ),
    },
    { type: "PLAY_CARD", playerId: alice.id, cardId: "attack-stop-duplicate", targetPlayerId: bob.id },
  );
  assert.equal(duplicate.events[0]?.type, "action-rejected");
  assert.match(duplicate.events[0]?.type === "action-rejected" ? duplicate.events[0].reason : "", /deja cette attaque/i);
});

function preparedState(hand: Card[], deck: Card[]): GameState {
  let state = createInitialGameState("RULE", "classic");
  state = addPlayer(state, "Alice").state;
  state = addPlayer(state, "Bob").state;
  const started = startGame(state, 42).state;
  const alice = started.players[0];
  assert.ok(alice);
  return {
    ...started,
    deck,
    currentPlayerId: alice.id,
    hasDrawnThisTurn: false,
    players: started.players.map((player) => (player.id === alice.id ? { ...player, hand, status: ["stopped"] } : player)),
  };
}
