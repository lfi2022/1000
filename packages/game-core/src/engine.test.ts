import assert from "node:assert/strict";
import test from "node:test";
import { addPlayer, applyAction, createInitialGameState, startGame } from "./engine.js";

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

