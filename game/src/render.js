// render.js — MORPH TIDE screens as DOM: menu with how-to-play, the morph
// board with ladder/flooded tiles/shells/rival, and the level debrief.
import { LEVELS } from "./words.js";
import { SCREENS, tideLevel } from "./state.js";
import { diffIndex } from "./morph.js";

function tiles(word, { changed = -1, flooded = -1, selected = -1, hintIndex = -1, hintLetter = "", shake = -1, small = false } = {}) {
  return `<div class="tiles${small ? " small" : ""}">` + word.split("").map((ch, i) => {
    const cls = ["tile"];
    if (i === changed) cls.push("changed");
    if (i === flooded) cls.push("flooded");
    if (i === selected) cls.push("selected");
    if (i === hintIndex) cls.push("hinted");
    if (i === shake) cls.push("shake");
    const ghost = i === hintIndex && hintLetter ? `<span class="ghost">${hintLetter.toUpperCase()}</span>` : "";
    const wave = i === flooded ? `<span class="wave">≈ FLOODED</span>` : "";
    return `<button class="${cls.join(" ")}" data-action="tile" data-index="${i}" aria-label="tile ${i + 1} letter ${ch}">${ch.toUpperCase()}${ghost}${wave}</button>`;
  }).join("") + `</div>`;
}

function ladderRungs(ladder, { compact = false } = {}) {
  return ladder.map((word, i) => {
    const changed = i > 0 ? diffIndex(ladder[i - 1], word) : -1;
    const arrow = i > 0 ? `<div class="rung-arrow">↓ changed tile ${changed + 1}</div>` : "";
    return `${arrow}<div class="rung">${tiles(word, { changed, small: compact })}</div>`;
  }).join("");
}

function exampleLadder() {
  const words = ["cat", "cot", "dot", "dog"];
  return words.map((word, i) => {
    const changed = i > 0 ? diffIndex(words[i - 1], word) : -1;
    const arrow = i > 0 ? `<span class="ex-arrow">→</span>` : "";
    return `${arrow}<span class="ex-word">${word.split("").map((ch, j) => `<span class="ex-tile${j === changed ? " changed" : ""}">${ch.toUpperCase()}</span>`).join("")}</span>`;
  }).join("");
}

export function renderMenu(game) {
  const cards = LEVELS.map((level, i) => {
    const locked = i + 1 > game.unlocked;
    const stars = game.stars[i] || 0;
    return `<button class="level-card${locked ? " locked" : ""}" data-action="level" data-index="${i}" ${locked ? "disabled" : ""}>
      <span class="level-num">LEVEL ${i + 1}</span>
      <span class="level-pair">${level.start.toUpperCase()} → ${level.target.toUpperCase()}</span>
      <span class="level-name">${level.name}</span>
      <span class="level-stars">${locked ? "🔒 locked" : "★".repeat(stars) + "☆".repeat(3 - stars)}</span>
    </button>`;
  }).join("");
  return `
  <header class="hero">
    <div class="hero-badge">A ONE-LETTER WORD LADDER WITH A RISING TIDE</div>
    <h1>MORPH <span>TIDE</span></h1>
    <p class="tagline">Change <b>one letter</b> at a time to morph the start word into the target — before the tide runs out of steps.</p>
  </header>
  <section class="panel howto">
    <h2>HOW TO PLAY</h2>
    <div class="example">${exampleLadder()}</div>
    <p class="howto-text">Pick a tile, press a letter. Every step must make a <b>real word</b> that differs by <b>exactly one letter</b>. Reach the target in as few steps as you can.</p>
    <div class="twists">
      <div class="twist flooded-card"><h3>≈ FLOODED TILE</h3><p>The tile you just changed floods for one turn — you cannot change the same tile twice in a row.</p></div>
      <div class="twist shell-card"><h3>🐚 SHELL LETTERS</h3><p>Two bonus letters per level. A word containing one scores <b>+50</b> and collects the shell.</p></div>
      <div class="twist crab-card"><h3>🦀 RIVAL CRAB</h3><p>A crab morphs its own ladder beside you. Beat it to the target for <b>+150</b>.</p></div>
    </div>
    <p class="controls">Controls: <b>click a tile</b> or <b>← →</b> to select · <b>type a letter</b> or tap the keyboard · <b>Backspace</b> undo · <b>Enter</b> hint · <b>F2</b> restart · <b>F3</b> mute</p>
  </section>
  <section class="panel">
    <div class="panel-head"><h2>CAMPAIGN — 12 LEVELS</h2><button class="btn daily" data-action="daily">🌊 DAILY TIDE</button></div>
    <div class="level-grid">${cards}</div>
    <p class="total">Campaign score: <b>${game.totalScore}</b> · stars earned: <b>${Object.values(game.stars).reduce((a, b) => a + b, 0)}/36</b></p>
  </section>`;
}

export function renderPlay(game) {
  const level = game.level;
  const stepsLeft = game.stepCap - game.stepsUsed;
  const tide = Math.round(tideLevel(game) * 100);
  const feedback = game.feedback ? `<div class="feedback ${game.feedback.kind}">${game.feedback.text}</div>` : "";
  const shells = level.shells.map((s) => `<span class="shell${game.shellsFound.includes(s) ? " found" : ""}">🐚 ${s.toUpperCase()}</span>`).join("");
  const rivalRungs = game.rival.ladder.map((w, i) => {
    const changed = i > 0 ? diffIndex(game.rival.ladder[i - 1], w) : -1;
    return `<div class="rival-rung">${w.split("").map((ch, j) => `<span class="rival-tile${j === changed ? " changed" : ""}">${ch.toUpperCase()}</span>`).join("")}</div>`;
  }).join("");
  const keyboard = "qwertyuiop asdfghjkl zxcvbnm".split(" ").map((row) =>
    `<div class="kb-row">${row.split("").map((ch) => `<button class="key" data-action="key" data-letter="${ch}">${ch.toUpperCase()}</button>`).join("")}</div>`
  ).join("");
  return `
  <header class="hud">
    <div class="hud-title">LEVEL ${game.levelIndex + 1} · ${level.name}${game.daily ? " · DAILY TIDE" : ""}</div>
    <div class="hud-pair">${level.start.toUpperCase()} <span>→</span> ${level.target.toUpperCase()}</div>
    <div class="hud-stats">
      <span class="stat">Steps left <b>${stepsLeft}</b></span>
      <span class="stat">Score <b>${game.score}</b></span>
      <span class="stat">Hints <b>${game.hintsUsed}</b></span>
      <span class="stat shells">${shells}</span>
    </div>
  </header>
  <div class="tide-wrap"><span class="tide-label">🌊 TIDE</span><div class="tide-meter"><div class="tide-fill" style="width:${tide}%"></div></div><span class="tide-pct">${game.stepsUsed}/${game.stepCap} steps</span></div>
  ${feedback}
  <main class="board">
    <section class="panel ladder-panel">
      <h2>YOUR LADDER</h2>
      <div class="ladder">${ladderRungs(game.ladder, { compact: true })}</div>
    </section>
    <section class="panel morph-panel">
      <div class="target-row"><span class="target-label">TARGET</span>${tiles(level.target, { small: true })}</div>
      <div class="current-label">YOUR WORD — pick a tile, press a letter</div>
      ${tiles(game.current, { changed: game.lastChanged, flooded: game.floodedIndex, selected: game.selectedTile, hintIndex: game.hint ? game.hint.index : -1, hintLetter: game.hint ? game.hint.letter : "", shake: game.shakeTile })}
      <div class="tile-legend"><span class="lg changed">changed</span><span class="lg flooded">≈ flooded: cannot change next</span><span class="lg selected">selected</span></div>
      <div class="keyboard">${keyboard}</div>
      <div class="actions">
        <button class="btn" data-action="hint">💡 HINT −30</button>
        <button class="btn" data-action="undo">↩ UNDO −15</button>
        <button class="btn" data-action="restart">⟳ RESTART</button>
        <button class="btn ghost-btn" data-action="menu">MENU</button>
      </div>
    </section>
    <aside class="panel rival-panel">
      <h2>🦀 RIVAL CRAB</h2>
      <div class="rival-ladder">${rivalRungs}</div>
      <p class="rival-note">${game.rival.finished ? "The crab reached the target!" : `Crab is on step ${game.rival.steps} — beat it for +150.`}</p>
      <div class="rival-target">target ${level.target.toUpperCase()}</div>
    </aside>
  </main>`;
}

export function renderDone(game) {
  const level = game.level;
  const r = game.result;
  const progress = LEVELS.map((l, i) => {
    const stars = game.stars[i] || 0;
    const cls = i === game.levelIndex ? "current" : stars ? "done" : i + 1 <= game.unlocked ? "open" : "locked";
    return `<span class="prog ${cls}" title="Level ${i + 1}">${i + 1}</span>`;
  }).join("");
  const rows = [
    ["Steps used", `${game.stepsUsed} (par ${r.par}, cap ${game.stepCap})`],
    ["Shells collected", `${game.shellsFound.length}/${level.shells.length} ${game.shellsFound.map((s) => "🐚" + s.toUpperCase()).join(" ")}`],
    ["Hints used", `${game.hintsUsed}`],
    ["Undos", `${game.undos}`],
    ["Beat the crab", r.beatRival ? "yes +150" : game.rival.finished ? "no — crab finished first" : "no"],
    ["Time bonus", `+${r.timeBonus}`],
    ["Level score", `${game.score}`],
  ].map(([k, v]) => `<div class="score-row"><span>${k}</span><b>${v}</b></div>`).join("");
  const hasNext = game.levelIndex + 1 < LEVELS.length;
  return `
  <header class="hero small-hero">
    <h1>${r.won ? "LEVEL COMPLETE" : "THE TIDE WINS"}</h1>
    <p class="tagline">${r.won ? `You morphed ${level.start.toUpperCase()} into ${level.target.toUpperCase()} in ${game.stepsUsed} steps.` : `Out of steps at ${game.current.toUpperCase()} — the target was ${level.target.toUpperCase()}.`}</p>
    <div class="stars-big">${"★".repeat(r.stars)}${"☆".repeat(3 - r.stars)}</div>
  </header>
  <main class="board done-board">
    <section class="panel ladder-panel">
      <h2>YOUR FULL LADDER</h2>
      <div class="ladder">${ladderRungs(game.ladder, { compact: true })}</div>
    </section>
    <section class="panel score-panel">
      <h2>SCORE BREAKDOWN</h2>
      ${rows}
      <div class="progress-row"><span>Campaign</span><div class="progress">${progress}</div></div>
      <p class="total">Campaign score: <b>${game.totalScore}</b></p>
      <div class="actions">
        ${r.won && hasNext ? `<button class="btn primary" data-action="next">NEXT LEVEL →</button>` : ""}
        <button class="btn" data-action="retry">${r.won ? "REPLAY" : "TRY AGAIN"}</button>
        <button class="btn ghost-btn" data-action="menu">MENU</button>
      </div>
    </section>
  </main>`;
}

export function renderGame(game) {
  if (game.screen === SCREENS.MENU) return renderMenu(game);
  if (game.screen === SCREENS.DONE) return renderDone(game);
  return renderPlay(game);
}
