// LESSEN's entry point: wires the state machine to the page.
// Clicking a letter tile drops that letter; typing and Enter do
// the same thing by hand. H hints, G gives up the ladder.

import {
  giveUpLadder,
  newRun,
  nextLadder,
  submitGuess,
  useHint,
} from "./game-state.js";
import { renderEnd, renderPlay, renderStart } from "./render.js";
import { isMuted, playDrop, playFinish, playStrike, setMuted } from "./sound.js";

const root = document.getElementById("app");
const BEST_KEY = "lessen-best-score";
const RUN_KEY = "lessen-run-index";

let state = null;
let draft = "";
let runIndex = Number(localStorage.getItem(RUN_KEY) || 0);

function bestScore() {
  const value = Number(localStorage.getItem(BEST_KEY) || 0);
  return value > 0 ? value : null;
}

function draw(focusGuess = false) {
  if (!state) {
    root.innerHTML = renderStart(bestScore());
    return;
  }
  if (state.screen === "end") {
    root.innerHTML = renderEnd(state, bestScore());
    return;
  }
  root.innerHTML = renderPlay(state, draft);
  if (focusGuess) {
    const input = document.getElementById("guess");
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
  }
}

function startRun() {
  state = newRun(runIndex);
  runIndex += 1;
  localStorage.setItem(RUN_KEY, String(runIndex));
  draft = "";
  draw(true);
}

function snapshot() {
  return {
    over: state.ladder.over,
    steps: state.ladder.steps.length,
  };
}

function afterAction(before) {
  const ladder = state.ladder;
  if (state.feedback.kind === "bad") playStrike();
  else if (ladder.over && !before.over) playFinish();
  else if (ladder.steps.length > before.steps) {
    playDrop(ladder.current.length);
  }
  if (state.screen === "end" && state.score > (bestScore() || 0)) {
    localStorage.setItem(BEST_KEY, String(state.score));
  }
  draw(!ladder.over);
}

function submitDraft() {
  const input = document.getElementById("guess");
  const value = input ? input.value : draft;
  if (!value.trim()) return;
  const before = snapshot();
  submitGuess(state, value);
  draft = "";
  afterAction(before);
}

root.addEventListener("click", (event) => {
  const dropButton = event.target.closest("[data-drop]");
  if (dropButton && state && !state.ladder.over) {
    const at = Number(dropButton.dataset.drop);
    const word = state.ladder.current;
    draft = word.slice(0, at) + word.slice(at + 1);
    draw(true);
    return;
  }
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const action = button.dataset.action;
  if (action === "start" || action === "again") startRun();
  else if (action === "submit") submitDraft();
  else if (action === "hint") {
    const before = snapshot();
    useHint(state);
    afterAction(before);
  } else if (action === "give-up") {
    const before = snapshot();
    giveUpLadder(state);
    afterAction(before);
  } else if (action === "next") {
    const before = snapshot();
    nextLadder(state);
    draft = "";
    afterAction(before);
  } else if (action === "mute") {
    setMuted(!isMuted());
    draw(false);
  }
});

root.addEventListener("input", (event) => {
  if (event.target.id === "guess") {
    draft = event.target.value.toUpperCase().replace(/[^A-Z]/g, "");
    event.target.value = draft;
  }
});

document.addEventListener("keydown", (event) => {
  if (!state) {
    if (event.key === "Enter") startRun();
    return;
  }
  if (state.screen === "end") {
    if (event.key === "Enter") startRun();
    return;
  }
  if (event.key === "Enter") {
    if (state.ladder.over) {
      const before = snapshot();
      nextLadder(state);
      draft = "";
      afterAction(before);
    } else {
      submitDraft();
    }
    return;
  }
  const typing = document.activeElement?.id === "guess";
  if (!typing && !state.ladder.over) {
    if (event.key.toLowerCase() === "h") {
      const before = snapshot();
      useHint(state);
      afterAction(before);
    } else if (event.key.toLowerCase() === "g") {
      const before = snapshot();
      giveUpLadder(state);
      afterAction(before);
    }
  }
});

draw(false);
