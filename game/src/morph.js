// morph.js — MORPH TIDE rules engine: one-letter morphs, the flooded-tile
// rule, and breadth-first search for shortest ladders and hints.
import { DICTIONARY } from "./words.js";

const byLength = new Map();
for (const word of DICTIONARY) {
  if (!byLength.has(word.length)) byLength.set(word.length, new Set());
  byLength.get(word.length).add(word);
}

export function isWord(word) {
  const set = byLength.get(word.length);
  return !!set && set.has(word);
}

export function wordsOfLength(length) {
  return [...(byLength.get(length) || [])];
}

// Index of the single differing letter, or -1 when the pair is not a morph.
export function diffIndex(a, b) {
  if (a.length !== b.length) return -1;
  let found = -1;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      if (found !== -1) return -1;
      found = i;
    }
  }
  return found;
}

export function neighbors(word) {
  const out = [];
  for (const other of wordsOfLength(word.length)) {
    const i = diffIndex(word, other);
    if (i !== -1) out.push({ word: other, index: i });
  }
  return out;
}

// Validate one proposed morph. floodedIndex is the tile changed on the
// previous move (-1 at the start): it may not change again this turn.
export function checkMorph(current, next, floodedIndex) {
  if (next === current) return { ok: false, reason: "same", message: "That is the same word." };
  const index = diffIndex(current, next);
  if (index === -1) return { ok: false, reason: "letters", message: "Change exactly one letter." };
  if (index === floodedIndex) {
    return { ok: false, reason: "flooded", index, message: `Tile ${index + 1} is flooded — it cannot change twice in a row.` };
  }
  if (!isWord(next)) return { ok: false, reason: "word", index, message: `${next.toUpperCase()} is not in the tide dictionary.` };
  return { ok: true, index };
}

// Shortest ladder from start to target under the flooded rule. State is
// (word, lastChangedIndex); returns the word list including both ends.
export function shortestPath(start, target, floodedIndex = -1) {
  if (start === target) return [start];
  const key = (word, last) => `${word}|${last}`;
  const prev = new Map();
  const queue = [{ word: start, last: floodedIndex }];
  prev.set(key(start, floodedIndex), null);
  while (queue.length) {
    const { word, last } = queue.shift();
    for (const { word: next, index } of neighbors(word)) {
      if (index === last) continue;
      const k = key(next, index);
      if (prev.has(k)) continue;
      prev.set(k, { word, last });
      if (next === target) {
        const path = [target];
        let cursor = { word, last };
        while (cursor) {
          path.unshift(cursor.word);
          cursor = prev.get(key(cursor.word, cursor.last));
        }
        return path;
      }
      queue.push({ word: next, last: index });
    }
  }
  return null;
}

export function hintStep(current, target, floodedIndex) {
  const path = shortestPath(current, target, floodedIndex);
  if (!path || path.length < 2) return null;
  const next = path[1];
  return { next, index: diffIndex(current, next), letter: next[diffIndex(current, next)], remaining: path.length - 1 };
}

export function maxSteps(level) {
  const path = shortestPath(level.start, level.target, -1);
  return path ? path.length - 1 + level.slack : 0;
}

export function scoreMove({ word, shells, stepNumber, maxSteps: cap }) {
  let points = 100;
  const shellHits = shells.filter((s) => word.includes(s));
  points += shellHits.length * 50;
  if (stepNumber <= cap - 2) points += 20;
  return { points, shellHits };
}
