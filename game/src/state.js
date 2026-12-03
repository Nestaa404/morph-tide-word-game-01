// state.js — MORPH TIDE game state: ladder, flooded tile, shells, tide
// meter, rival crab, score and campaign progress.
import { LEVELS } from "./words.js";
import { checkMorph, hintStep, maxSteps, scoreMove, shortestPath } from "./morph.js";

export const SCREENS = { MENU: "menu", PLAY: "play", DONE: "done" };

export function dailyLevel(date = new Date()) {
  const seed = date.getFullYear() * 372 + (date.getMonth() + 1) * 31 + date.getDate();
  return LEVELS[seed % LEVELS.length];
}

export function createGame() {
  return {
    screen: SCREENS.MENU,
    levelIndex: 0,
    level: LEVELS[0],
    ladder: [],
    current: "",
    floodedIndex: -1,
    selectedTile: 0,
    stepsUsed: 0,
    stepCap: 0,
    score: 0,
    shellsFound: [],
    hintsUsed: 0,
    undos: 0,
    feedback: null,
    hint: null,
    startedAt: 0,
    elapsed: 0,
    rival: { ladder: [], current: "", steps: 0, finished: false, tick: 0 },
    unlocked: 1,
    stars: {},
    totalScore: 0,
    daily: false,
    result: null,
    shakeTile: -1,
    lastChanged: -1,
  };
}

export function startLevel(game, levelIndex, { daily = false } = {}) {
  const level = daily ? dailyLevel() : LEVELS[levelIndex];
  game.levelIndex = daily ? LEVELS.indexOf(level) : levelIndex;
  game.level = level;
  game.daily = daily;
  game.ladder = [level.start];
  game.current = level.start;
  game.floodedIndex = -1;
  game.selectedTile = 0;
  game.stepsUsed = 0;
  game.stepCap = maxSteps(level);
  game.score = 0;
  game.shellsFound = [];
  game.hintsUsed = 0;
  game.undos = 0;
  game.feedback = { kind: "info", text: `Morph ${level.start.toUpperCase()} into ${level.target.toUpperCase()} — one letter per step.` };
  game.hint = null;
  game.startedAt = performance.now();
  game.elapsed = 0;
  game.rival = { ladder: [level.start], current: level.start, steps: 0, finished: false, tick: 0 };
  game.result = null;
  game.shakeTile = -1;
  game.lastChanged = -1;
  game.screen = SCREENS.PLAY;
  return game;
}

function rivalAdvance(game) {
  const rival = game.rival;
  if (rival.finished) return;
  rival.tick += 1;
  // The crab scuttles one rung roughly every other player move.
  if (rival.tick % 2 !== 0) return;
  const last = rival.ladder.length > 1
    ? rival.ladder[rival.ladder.length - 2].split("").findIndex((c, i) => c !== rival.current[i])
    : -1;
  const path = shortestPath(rival.current, game.level.target, last);
  if (!path || path.length < 2) return;
  rival.current = path[1];
  rival.ladder.push(rival.current);
  rival.steps += 1;
  if (rival.current === game.level.target) rival.finished = true;
}

export function applyMorph(game, next) {
  if (game.screen !== SCREENS.PLAY) return game;
  const check = checkMorph(game.current, next, game.floodedIndex);
  if (!check.ok) {
    game.feedback = { kind: "bad", text: `✗ ${check.message}` };
    game.shakeTile = check.index ?? game.selectedTile;
    return game;
  }
  const from = game.current;
  game.current = next;
  game.ladder.push(next);
  game.stepsUsed += 1;
  game.floodedIndex = check.index;
  game.lastChanged = check.index;
  game.selectedTile = (check.index + 1) % next.length;
  game.hint = null;
  game.shakeTile = -1;
  const { points, shellHits } = scoreMove({ word: next, shells: game.level.shells, stepNumber: game.stepsUsed, maxSteps: game.stepCap });
  game.score += points;
  for (const shell of shellHits) {
    if (!game.shellsFound.includes(shell)) game.shellsFound.push(shell);
  }
  const shellText = shellHits.length ? ` SHELL LETTER ${shellHits.map((s) => s.toUpperCase()).join(" + ")}!` : "";
  game.feedback = { kind: "good", text: `${from.toUpperCase()} → ${next.toUpperCase()} +${points}${shellText}` };
  rivalAdvance(game);
  if (next === game.level.target) finishLevel(game, true);
  else if (game.stepsUsed >= game.stepCap) finishLevel(game, false);
  return game;
}

export function applyLetter(game, letter) {
  const chars = game.current.split("");
  chars[game.selectedTile] = letter.toLowerCase();
  return applyMorph(game, chars.join(""));
}

export function useHint(game) {
  if (game.screen !== SCREENS.PLAY) return game;
  const hint = hintStep(game.current, game.level.target, game.floodedIndex);
  if (!hint) {
    game.feedback = { kind: "bad", text: "No ladder leads home from here — undo a step." };
    return game;
  }
  game.hint = hint;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - 30);
  game.selectedTile = hint.index;
  game.feedback = { kind: "hint", text: `HINT: change tile ${hint.index + 1} to ${hint.letter.toUpperCase()} (−30). ${hint.remaining} step${hint.remaining === 1 ? "" : "s"} to go.` };
  return game;
}

export function undoStep(game) {
  if (game.screen !== SCREENS.PLAY || game.ladder.length < 2) return game;
  game.ladder.pop();
  game.current = game.ladder[game.ladder.length - 1];
  game.stepsUsed -= 1;
  game.undos += 1;
  game.score = Math.max(0, game.score - 15);
  game.hint = null;
  if (game.ladder.length >= 2) {
    const prev = game.ladder[game.ladder.length - 2];
    game.floodedIndex = prev.split("").findIndex((c, i) => c !== game.current[i]);
  } else {
    game.floodedIndex = -1;
  }
  game.feedback = { kind: "info", text: `Undid a step (−15). Back at ${game.current.toUpperCase()}.` };
  return game;
}

export function finishLevel(game, won) {
  game.elapsed = (performance.now() - game.startedAt) / 1000;
  const beatRival = won && !game.rival.finished;
  if (beatRival) game.score += 150;
  const par = game.stepCap - game.level.slack;
  let stars = 0;
  if (won) {
    stars = 1;
    if (game.stepsUsed <= par + 1) stars = 2;
    if (game.stepsUsed <= par && game.hintsUsed === 0) stars = 3;
  }
  game.result = {
    won,
    stars,
    beatRival,
    par,
    timeBonus: won ? Math.max(0, 120 - Math.floor(game.elapsed)) : 0,
  };
  if (won) {
    game.score += game.result.timeBonus;
    game.stars[game.levelIndex] = Math.max(game.stars[game.levelIndex] || 0, stars);
    game.totalScore += game.score;
    game.unlocked = Math.max(game.unlocked, Math.min(LEVELS.length, game.levelIndex + 2));
  }
  game.screen = SCREENS.DONE;
  return game;
}

export function tideLevel(game) {
  return game.stepCap ? game.stepsUsed / game.stepCap : 0;
}
