import assert from "node:assert/strict";
import test from "node:test";
import type { Card, GameState } from "@road-party/shared";
import { addPlayer, applyAction, createInitialGameState, restartGame, startGame } from "./engine.js";
import { createDeck } from "./cards/deck.js";
import { resolveVariant } from "./variants/index.js";

const distanceCard: Card = {
  id: "distance-test",
  code: "distance-sprint",
  name: "Sprint",
  type: "distance",
  value: 25,
  description: "test",
  asset: "/assets/cards/sprint.png",
};

const greenLightCard: Card = {
  id: "ignition-test",
  code: "defense-ignition",
  name: "Ignition",
  type: "defense",
  effect: "stopped",
  description: "test",
  asset: "/assets/cards/ignition.png",
};

const fillerCard: Card = {
  id: "filler-test",
  code: "distance-cruise",
  name: "Cruise",
  type: "distance",
  value: 50,
  description: "test",
  asset: "/assets/cards/cruise.png",
};

const stopAttackCard: Card = {
  id: "hazard-stalled-test",
  code: "hazard-stalled",
  name: "Cale",
  type: "attack",
  effect: "stopped",
  description: "test",
  asset: "/assets/cards/cale.png",
};

const speedAttackCard: Card = {
  id: "hazard-traffic-jam-test",
  code: "hazard-traffic-jam",
  name: "Embouteillage",
  type: "attack",
  effect: "speed-limited",
  description: "test",
  asset: "/assets/cards/embouteillage.png",
};

const garageCard: Card = {
  id: "repair-garage-test",
  code: "repair-garage",
  name: "Garage",
  type: "defense",
  effect: "accident",
  description: "test",
  asset: "/assets/cards/garage.png",
};

const reflexCard: Card = {
  id: "shield-reflex-test",
  code: "shield-reflex-mode",
  name: "Reflex Mode",
  type: "immunity",
  effect: "accident",
  description: "test",
  asset: "/assets/cards/reflex-mode.png",
};

const vipCard: Card = {
  id: "shield-vip-test",
  code: "shield-vip-pass",
  name: "VIP Pass",
  type: "immunity",
  effect: "stopped",
  description: "test",
  asset: "/assets/cards/vip-pass.png",
};

const breakdownAttackCard: Card = {
  id: "hazard-breakdown-test",
  code: "hazard-breakdown",
  name: "Breakdown",
  type: "attack",
  effect: "accident",
  description: "test",
  asset: "/assets/cards/breakdown.png",
};

test("server-side rules deal private hands and reject out-of-turn actions", () => {
  let state = createInitialGameState("ABCD", "classic");
  state = addPlayer(state, "Alice").state;
  state = addPlayer(state, "Bob").state;
  const started = startGame(state, 42);
  assert.equal(started.state.phase, "playing");
  assert.equal(started.state.players[0]?.hand.length, 7);
  assert.equal(started.events.filter((event) => event.type === "card-drawn").length, 1);
  const bob = started.state.players[1];
  assert.ok(bob);
  const result = applyAction(started.state, { type: "DISCARD_CARD", playerId: bob.id, cardId: bob.hand[0]?.id ?? "" });
  assert.equal(result.events[0]?.type, "action-rejected");
});

test("players start stopped and cannot play distance before Ignition", () => {
  const state = preparedState([distanceCard], [fillerCard]);
  const alice = state.players[0];
  assert.ok(alice);
  assert.deepEqual(alice.status, ["stopped"]);

  const result = applyAction(state, { type: "PLAY_CARD", playerId: alice.id, cardId: distanceCard.id });
  assert.equal(result.events[0]?.type, "action-rejected");
  assert.match(result.events[0]?.type === "action-rejected" ? result.events[0].reason : "", /ignition/i);
});

test("turn starts with automatic draw and play passes to next player", () => {
  const hand = [
    greenLightCard,
    fillerCard,
    { ...fillerCard, id: "filler-2" },
    { ...fillerCard, id: "filler-3" },
    { ...fillerCard, id: "filler-4" },
    { ...fillerCard, id: "filler-5" },
    { ...fillerCard, id: "filler-6" },
  ];
  const state = preparedState(hand, [{ ...fillerCard, id: "drawn" }]);
  const alice = state.players[0];
  const bob = state.players[1];
  assert.ok(alice);
  assert.ok(bob);
  assert.equal(alice.hand.length, 7);
  const played = applyAction(state, { type: "PLAY_CARD", playerId: alice.id, cardId: greenLightCard.id });
  assert.equal(played.state.players[0]?.status.includes("stopped"), false);
  assert.equal(played.state.players[0]?.hand.length, 6);
  assert.equal(played.state.currentPlayerId, bob.id);
  assert.equal(played.state.players[1]?.hand.length, 7);
  assert.equal(played.state.log[0]?.type, "card-played");
  assert.equal(played.events.some((event) => event.type === "turn-ended"), true);
  assert.equal(played.events.some((event) => event.type === "card-drawn" && event.playerId === bob.id), true);
});

test("classic deck matches the DeadLine base card composition", () => {
  const deck = createDeck(resolveVariant("classic"));
  assert.equal(deck.length, 108);
  assert.equal(deck.filter((card) => card.code === "defense-ignition").length, 14);
  assert.equal(deck.filter((card) => card.code === "hazard-breakdown").length, 5);
  assert.equal(deck.filter((card) => card.code === "distance-full-speed").length, 12);
  assert.equal(deck.filter((card) => card.type === "immunity").length, 4);
  assert.ok(deck.every((card) => card.asset.startsWith("/assets/cards/")));
});

test("repairing a non-stopped hazard does not require Ignition before distance", () => {
  const base = preparedState([garageCard, distanceCard], []);
  const state = {
    ...base,
    players: base.players.map((player, index) => (index === 0 ? { ...player, status: ["accident" as const] } : player)),
  };
  const alice = state.players[0];
  assert.ok(alice);

  const repaired = applyAction(state, { type: "PLAY_CARD", playerId: alice.id, cardId: garageCard.id });
  assert.equal(repaired.events[0]?.type, "card-played");
  assert.deepEqual(repaired.state.players[0]?.status, []);

  const distance = applyAction(
    { ...repaired.state, currentPlayerId: alice.id },
    { type: "PLAY_CARD", playerId: alice.id, cardId: distanceCard.id },
  );
  assert.equal(distance.events[0]?.type, "card-played");
});

test("useless defense cards are rejected and must be discarded", () => {
  const base = preparedState([greenLightCard, garageCard], []);
  const alice = base.players[0];
  assert.ok(alice);
  const rolling = {
    ...base,
    players: base.players.map((player) => (player.id === alice.id ? { ...player, status: [] } : player)),
  };

  const ignition = applyAction(rolling, { type: "PLAY_CARD", playerId: alice.id, cardId: greenLightCard.id });
  assert.equal(ignition.events[0]?.type, "action-rejected");
  assert.match(ignition.events[0]?.type === "action-rejected" ? ignition.events[0].reason : "", /ne sert pas/i);

  const garage = applyAction(rolling, { type: "PLAY_CARD", playerId: alice.id, cardId: garageCard.id });
  assert.equal(garage.events[0]?.type, "action-rejected");
  assert.match(garage.events[0]?.type === "action-rejected" ? garage.events[0].reason : "", /ne sert pas/i);

  const discard = applyAction(rolling, { type: "DISCARD_CARD", playerId: alice.id, cardId: garageCard.id });
  assert.equal(discard.events[0]?.type, "card-discarded");
});

test("discarded cards return to the deck", () => {
  const base = preparedState([garageCard], [{ ...fillerCard, id: "deck-before" }]);
  const alice = base.players[0];
  assert.ok(alice);

  const discarded = applyAction(base, { type: "DISCARD_CARD", playerId: alice.id, cardId: garageCard.id });
  assert.equal(discarded.events[0]?.type, "card-discarded");
  assert.equal(discarded.state.deck.at(-1)?.id, garageCard.id);
});

test("immunity cards are playable anytime and add 100 bornes", () => {
  const base = preparedState([reflexCard], []);
  const alice = base.players[0];
  assert.ok(alice);
  const rolling = {
    ...base,
    players: base.players.map((player) => (player.id === alice.id ? { ...player, status: [], distance: 0 } : player)),
  };

  const atout = applyAction(rolling, { type: "PLAY_CARD", playerId: alice.id, cardId: reflexCard.id });
  assert.equal(atout.events[0]?.type, "card-played");
  assert.equal(atout.state.players[0]?.distance, 100);
});

test("distance and spontaneous immunity must land exactly on 1000", () => {
  const base = preparedState([distanceCard, reflexCard], []);
  const alice = base.players[0];
  assert.ok(alice);
  const nearFinish = {
    ...base,
    players: base.players.map((player) => (player.id === alice.id ? { ...player, status: [], distance: 990 } : player)),
  };

  const distance = applyAction(nearFinish, { type: "PLAY_CARD", playerId: alice.id, cardId: distanceCard.id });
  assert.equal(distance.events[0]?.type, "action-rejected");
  assert.match(distance.events[0]?.type === "action-rejected" ? distance.events[0].reason : "", /exactement/i);

  const atout = applyAction(nearFinish, { type: "PLAY_CARD", playerId: alice.id, cardId: reflexCard.id });
  assert.equal(atout.events[0]?.type, "action-rejected");
  assert.match(atout.events[0]?.type === "action-rejected" ? atout.events[0].reason : "", /exactement/i);
});

test("matching immunity in hand offers immediate counter for 300 bornes and refills to six cards", () => {
  const base = preparedState([breakdownAttackCard], [
    { ...fillerCard, id: "draw-1" },
    { ...fillerCard, id: "draw-2" },
    { ...fillerCard, id: "draw-3" },
    { ...fillerCard, id: "draw-4" },
    { ...fillerCard, id: "draw-5" },
    { ...fillerCard, id: "draw-6" },
  ]);
  const alice = base.players[0];
  const bob = base.players[1];
  assert.ok(alice);
  assert.ok(bob);
  const state = {
    ...base,
    players: base.players.map((player) => {
      if (player.id === alice.id) return { ...player, hand: [breakdownAttackCard], status: [], distance: 0 };
      if (player.id === bob.id) return { ...player, hand: [{ ...reflexCard, id: "shield-reflex-coup-fourre" }], status: [], distance: 0 };
      return player;
    }),
  };

  const attack = applyAction(state, { type: "PLAY_CARD", playerId: alice.id, cardId: breakdownAttackCard.id, targetPlayerId: bob.id });
  assert.equal(attack.events[0]?.type, "card-played");
  assert.equal(attack.events[1]?.type, "counter-available");
  assert.equal(attack.state.pendingCounter?.targetPlayerId, bob.id);
  assert.equal(attack.state.players.find((player) => player.id === bob.id)?.status.includes("accident"), false);

  const coupFourre = applyAction(attack.state, {
    type: "COUNTER_ATTACK",
    playerId: bob.id,
    cardId: "shield-reflex-coup-fourre",
  });
  assert.equal(coupFourre.events[0]?.type, "counter-played");
  assert.equal(coupFourre.events.some((event) => event.type === "counter-played"), true);
  const updatedBob = coupFourre.state.players.find((player) => player.id === bob.id);
  assert.equal(updatedBob?.distance, 300);
  assert.equal(updatedBob?.hand.length, 6);
  assert.deepEqual(updatedBob?.status, []);
});

test("coup fourre may exceed 1000 and ends the game", () => {
  const base = preparedState([breakdownAttackCard], [{ ...fillerCard, id: "draw-cf" }]);
  const alice = base.players[0];
  const bob = base.players[1];
  assert.ok(alice);
  assert.ok(bob);
  const state = {
    ...base,
    players: base.players.map((player) => {
      if (player.id === alice.id) return { ...player, hand: [breakdownAttackCard], status: [], distance: 0 };
      if (player.id === bob.id) return { ...player, hand: [{ ...reflexCard, id: "shield-reflex-over" }], status: [], distance: 900 };
      return player;
    }),
  };

  const attack = applyAction(state, { type: "PLAY_CARD", playerId: alice.id, cardId: breakdownAttackCard.id, targetPlayerId: bob.id });
  const coupFourre = applyAction(attack.state, { type: "COUNTER_ATTACK", playerId: bob.id, cardId: "shield-reflex-over" });
  assert.equal(coupFourre.state.phase, "ended");
  assert.equal(coupFourre.state.winnerId, bob.id);
  assert.equal(coupFourre.state.players.find((player) => player.id === bob.id)?.distance, 1200);
});

test("VIP Pass protects against stopped and speed limit attacks", () => {
  const base = preparedState([vipCard, distanceCard], []);
  const alice = base.players[0];
  const bob = base.players[1];
  assert.ok(alice);
  assert.ok(bob);
  const withVip = applyAction(
    { ...base, players: base.players.map((player) => (player.id === alice.id ? { ...player, status: [], distance: 0 } : player)) },
    { type: "PLAY_CARD", playerId: alice.id, cardId: vipCard.id },
  ).state;
  const protectedAlice = withVip.players[0];
  assert.ok(protectedAlice?.immunities.includes("stopped"));

  const attacked = applyAction(
    {
      ...withVip,
      currentPlayerId: bob.id,
      players: withVip.players.map((player) => (player.id === bob.id ? { ...player, hand: [speedAttackCard] } : player)),
    },
    { type: "PLAY_CARD", playerId: bob.id, cardId: speedAttackCard.id, targetPlayerId: alice.id },
  );
  assert.equal(attacked.events[0]?.type, "action-rejected");
  assert.match(attacked.events[0]?.type === "action-rejected" ? attacked.events[0].reason : "", /protegee/i);

  const fastDistance = applyAction(
    {
      ...withVip,
      currentPlayerId: alice.id,
      players: withVip.players.map((player) =>
        player.id === alice.id ? { ...player, hand: [{ ...fillerCard, value: 100 }], status: ["speed-limited" as const] } : player,
      ),
    },
    { type: "PLAY_CARD", playerId: alice.id, cardId: fillerCard.id },
  );
  assert.equal(fastDistance.events[0]?.type, "card-played");
});

test("ended games can be restarted with the same players reset", () => {
  const base = preparedState([distanceCard], []);
  const ended = {
    ...base,
    phase: "ended" as const,
    winnerId: base.players[0]?.id,
    players: base.players.map((player) => ({ ...player, distance: 1000, immunities: ["stopped"], status: [] })),
  };
  const restarted = restartGame(ended, 42);
  assert.equal(restarted.state.phase, "playing");
  assert.equal(restarted.state.winnerId, undefined);
  assert.equal(restarted.state.players.every((player) => player.distance === 0), true);
  assert.equal(restarted.state.players.every((player) => player.status.includes("stopped")), true);
  assert.equal(restarted.state.players.every((player) => player.immunities.length === 0), true);
});

test("stopped players can still attack but cannot play distance", () => {
  const base = preparedState([stopAttackCard, garageCard], []);
  const alice = base.players[0];
  const bob = base.players[1];
  assert.ok(alice);
  assert.ok(bob);
  const broken = {
    ...base,
    players: base.players.map((player) => {
      if (player.id === alice.id) return { ...player, status: ["accident" as const] };
      if (player.id === bob.id) return { ...player, hand: [], status: [] };
      return player;
    }),
  };

  const attack = applyAction(broken, { type: "PLAY_CARD", playerId: alice.id, cardId: stopAttackCard.id, targetPlayerId: bob.id });
  assert.equal(attack.events[0]?.type, "card-played");

  const distance = applyAction({ ...broken, currentPlayerId: alice.id, players: broken.players.map((player) => player.id === alice.id ? { ...player, hand: [distanceCard] } : player) }, { type: "PLAY_CARD", playerId: alice.id, cardId: distanceCard.id });
  assert.equal(distance.events[0]?.type, "action-rejected");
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
    players: state.players.map((player) =>
      player.id === alice.id || player.id === bob.id ? { ...player, hand: player.id === bob.id ? [] : player.hand, status: [] } : player,
    ),
  };
  const first = applyAction(base, { type: "PLAY_CARD", playerId: alice.id, cardId: stopAttackCard.id, targetPlayerId: bob.id });
  assert.equal(first.events[0]?.type, "card-played");
  assert.deepEqual(first.state.players.find((player) => player.id === bob.id)?.status, ["stopped"]);

  const second = applyAction(
    { ...first.state, currentPlayerId: alice.id },
    { type: "PLAY_CARD", playerId: alice.id, cardId: speedAttackCard.id, targetPlayerId: bob.id },
  );
  assert.equal(second.events[0]?.type, "card-played");
  assert.deepEqual(second.state.players.find((player) => player.id === bob.id)?.status.sort(), ["speed-limited", "stopped"].sort());

  const duplicate = applyAction(
    {
      ...second.state,
      currentPlayerId: alice.id,
      players: second.state.players.map((player) =>
        player.id === alice.id ? { ...player, hand: [{ ...stopAttackCard, id: "hazard-stalled-duplicate" }] } : player,
      ),
    },
    { type: "PLAY_CARD", playerId: alice.id, cardId: "hazard-stalled-duplicate", targetPlayerId: bob.id },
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
    players: started.players.map((player) => (player.id === alice.id ? { ...player, hand, status: ["stopped"] } : player)),
  };
}
