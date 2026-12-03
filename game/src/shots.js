// shots.js — deterministic screenshot staging for MORPH TIDE. Each ?shot=
// scene drives the real game state through real morphs, then flags ready.
import { createGame, startLevel, applyMorph, useHint, SCREENS } from "./state.js";

function playPath(game, words) {
  for (const word of words) applyMorph(game, word);
  return game;
}

export function stageShot(name) {
  const game = createGame();
  if (name === "cover") {
    game.unlocked = 7;
    game.stars = { 0: 3, 1: 3, 2: 2, 3: 2, 4: 3, 5: 1 };
    game.totalScore = 2840;
    game.screen = SCREENS.MENU;
    return game;
  }
  if (name === "morph") {
    startLevel(game, 6); // COLD -> WARM
    playPath(game, ["cord", "card"]);
    game.selectedTile = 0;
    return game;
  }
  if (name === "hint") {
    startLevel(game, 7); // LOVE -> HATE
    playPath(game, ["live", "hive", "have"]);
    useHint(game);
    return game;
  }
  if (name === "finish") {
    startLevel(game, 11); // SNAKE -> PLATE
    game.unlocked = 12;
    game.stars = { 0: 3, 1: 3, 2: 2, 3: 3, 4: 3, 5: 2, 6: 3, 7: 2, 8: 3, 9: 3, 10: 2 };
    game.totalScore = 5120;
    playPath(game, ["stake", "state", "slate", "plate"]);
    return game;
  }
  return game;
}
