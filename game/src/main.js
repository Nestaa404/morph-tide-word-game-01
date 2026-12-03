// main.js — MORPH TIDE entrypoint: renders the game, wires mouse and
// keyboard input, and stages deterministic scenes for screenshots.
import { createGame } from "./state.js";
import { renderGame } from "./render.js";
import { handleAction, handleKey } from "./input.js";
import { stageShot } from "./shots.js";

const params = new URLSearchParams(location.search);
const shot = params.get("shot");
const game = shot ? stageShot(shot) : createGame();
const root = document.getElementById("app");

function rerender() {
  root.innerHTML = renderGame(game);
}

root.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button || button.disabled) return;
  handleAction(game, button.dataset.action, button.dataset, rerender);
});

document.addEventListener("keydown", (event) => {
  if (["ArrowLeft", "ArrowRight", "Backspace", "F2", "F3"].includes(event.key)) event.preventDefault();
  handleKey(game, event, rerender);
});

rerender();
window.__morphTide = game;
window.__shotReady = true;
