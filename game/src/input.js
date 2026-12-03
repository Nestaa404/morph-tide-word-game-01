// input.js — MORPH TIDE controls: tile selection and letter entry by
// physical keyboard, on-screen keyboard and mouse clicks.
import { SCREENS, startLevel, applyLetter, useHint, undoStep } from "./state.js";
import { sfx } from "./audio.js";

export function handleAction(game, action, dataset, rerender) {
  if (action === "level") {
    startLevel(game, Number(dataset.index));
    sfx.select();
  } else if (action === "daily") {
    startLevel(game, 0, { daily: true });
    sfx.select();
  } else if (action === "tile" && game.screen === SCREENS.PLAY) {
    game.selectedTile = Number(dataset.index);
    sfx.select();
  } else if (action === "key" && game.screen === SCREENS.PLAY) {
    pressLetter(game, dataset.letter);
  } else if (action === "hint") {
    useHint(game);
    sfx.hint();
  } else if (action === "undo") {
    undoStep(game);
    sfx.select();
  } else if (action === "restart" || action === "retry") {
    startLevel(game, game.levelIndex, { daily: game.daily });
    sfx.select();
  } else if (action === "next") {
    startLevel(game, Math.min(game.levelIndex + 1, 11));
    sfx.select();
  } else if (action === "menu") {
    game.screen = SCREENS.MENU;
    sfx.select();
  }
  rerender();
  return game;
}

function pressLetter(game, letter) {
  const before = game.current;
  const feedbackBefore = game.feedback;
  applyLetter(game, letter);
  if (game.current !== before) {
    if (game.feedback && game.feedback.text.includes("SHELL")) sfx.shell();
    else sfx.morph();
    if (game.screen === SCREENS.DONE) {
      if (game.result && game.result.won) sfx.win();
      else sfx.lose();
    }
  } else if (game.feedback !== feedbackBefore) {
    sfx.bad();
  }
}

export function handleKey(game, event, rerender) {
  const key = event.key;
  if (key === "F3") {
    sfx.toggleMute();
    return;
  }
  if (game.screen === SCREENS.MENU) {
    if (key === "Enter") {
      startLevel(game, 0);
      rerender();
    }
    return;
  }
  if (game.screen === SCREENS.DONE) {
    if (key === "Enter" && game.result && game.result.won && game.levelIndex < 11) {
      startLevel(game, game.levelIndex + 1);
      rerender();
    } else if (key === "r" || key === "R") {
      startLevel(game, game.levelIndex, { daily: game.daily });
      rerender();
    } else if (key === "Escape") {
      game.screen = SCREENS.MENU;
      rerender();
    }
    return;
  }
  // Play screen: every letter key morphs the selected tile, so shortcuts
  // live on non-letter keys (Enter = hint, F2 = restart).
  if (/^[a-zA-Z]$/.test(key)) {
    pressLetter(game, key);
    rerender();
  } else if (key === "Enter" || key === "?") {
    useHint(game);
    sfx.hint();
    rerender();
  } else if (key === "F2") {
    startLevel(game, game.levelIndex, { daily: game.daily });
    rerender();
  } else if (key === "ArrowLeft") {
    game.selectedTile = (game.selectedTile + game.current.length - 1) % game.current.length;
    sfx.select();
    rerender();
  } else if (key === "ArrowRight") {
    game.selectedTile = (game.selectedTile + 1) % game.current.length;
    sfx.select();
    rerender();
  } else if (key === "Backspace") {
    undoStep(game);
    rerender();
  } else if (key === "Escape") {
    game.screen = SCREENS.MENU;
    rerender();
  }
}
