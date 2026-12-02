// Everything the player sees, as HTML built from game state.
// The start screen is the cover: it shows the staircase, the rules
// and the controls before a single move is made.

import { WORD_BANK } from "./word-bank.js";
import { GRADE_LINES, POINTS } from "./ladders.js";
import { currentWaysDown, elapsedSeconds, runGrade } from "./game-state.js";
import { isMuted } from "./sound.js";

function tiles(word, droppedAt = -1, dropped = null, clickable = false) {
  const parts = [];
  for (let i = 0; i <= word.length; i += 1) {
    if (i === droppedAt && dropped) {
      parts.push(
        `<span class="tile ghost" title="the dropped ${dropped}">${dropped}</span>`,
      );
    }
    if (i < word.length) {
      const letter = word[i];
      parts.push(
        clickable
          ? `<button type="button" class="tile live" data-drop="${i}" ` +
              `title="Drop the ${letter}">${letter}</button>`
          : `<span class="tile">${letter}</span>`,
      );
    }
  }
  return `<span class="tiles">${parts.join("")}</span>`;
}

function staircase(steps) {
  return steps
    .map(
      (step, index) =>
        `<div class="stair" style="--indent:${index}">` +
        tiles(step.word, step.droppedAt, step.dropped) +
        (step.dropped
          ? `<span class="stair-note">dropped ${step.dropped}</span>`
          : `<span class="stair-note">start</span>`) +
        `</div>`,
    )
    .join("");
}

const EXAMPLE_STEPS = [
  { word: "PLANET", dropped: null, droppedAt: -1 },
  { word: "PLANE", dropped: "T", droppedAt: 5 },
  { word: "PANE", dropped: "L", droppedAt: 1 },
  { word: "PAN", dropped: "E", droppedAt: 3 },
  { word: "AN", dropped: "P", droppedAt: 0 },
  { word: "A", dropped: "N", droppedAt: 1 },
];

export function renderStart(best) {
  return `
  <section class="card start-card">
    <div class="start-left">
      <p class="eyebrow">A word game about losing letters</p>
      <h1>LESSEN</h1>
      <p class="tagline">Shrink PLANET to A, one letter at a time.</p>
      <div class="example">${staircase(EXAMPLE_STEPS)}</div>
    </div>
    <div class="start-right">
      <h2>How to play</h2>
      <ol class="rules">
        <li><strong>Delete exactly one letter</strong> from the word.
          Keep the order of the rest. PLANET can become PLANE or PLANT,
          never PLANETS or PENTAL.</li>
        <li><strong>The result must be a word</strong> in the game's
          ${WORD_BANK.size}-word bank. Some branches dead-end at three
          letters; the best reach A or I.</li>
        <li><strong>Three ladders make a run.</strong> Smaller finishes
          score more. Three strikes crumble a ladder. A hint costs
          ${POINTS.hintCost} and names a branch worth taking.</li>
      </ol>
      <p class="controls">
        <strong>Controls:</strong> click a letter tile to drop it, or type
        the new word and press Enter. H for a hint, G to give up a ladder.
      </p>
      <button type="button" class="primary" data-action="start">
        Start shrinking
      </button>
      ${best ? `<p class="best">Best run so far: ${best}</p>` : ""}
    </div>
  </section>`;
}

function strikeMarks(ladder) {
  const marks = [];
  for (let i = 0; i < POINTS.strikesPerLadder; i += 1) {
    marks.push(
      `<span class="strike ${i < ladder.strikes ? "used" : ""}">✕</span>`,
    );
  }
  return marks.join("");
}

export function renderPlay(state, draft) {
  const ladder = state.ladder;
  const ways = ladder.over ? 0 : currentWaysDown(state).length;
  const lastLadder = state.ladderIndex + 1 >= state.starts.length;
  return `
  <section class="card play-card">
    <header class="play-head">
      <span class="logo">LESSEN</span>
      <span>Ladder ${state.ladderIndex + 1} of ${state.starts.length}</span>
      <span>Score <strong>${state.score}</strong></span>
      <span class="strikes">${strikeMarks(ladder)}</span>
      <button type="button" class="quiet" data-action="mute">
        ${isMuted() ? "Sound off" : "Sound on"}
      </button>
    </header>
    <div class="play-body">
      <div class="stairs">${staircase(ladder.steps)}</div>
      <div class="panel">
        <p class="panel-label">${
          ladder.over ? "This ladder ended at" : "Now shrink"
        }</p>
        <div class="current">${tiles(ladder.current, -1, null, !ladder.over)}</div>
        ${
          ladder.over
            ? `<button type="button" class="primary" data-action="next">
                 ${lastLadder ? "See the result" : "Next ladder"}
               </button>`
            : `<label class="guess-label" for="guess">
                 Type the word with one letter deleted
               </label>
               <div class="guess-row">
                 <input id="guess" autocomplete="off" spellcheck="false"
                   maxlength="${ladder.current.length - 1}"
                   value="${draft}" placeholder="${ladder.current.length - 1} letters">
                 <button type="button" class="primary" data-action="submit">
                   Drop it
                 </button>
               </div>
               <p class="ways">${ways} ${ways === 1 ? "way" : "ways"} down
                 from ${ladder.current} — some reach smaller than others.</p>
               <div class="panel-buttons">
                 <button type="button" data-action="hint">
                   Hint (-${POINTS.hintCost})
                 </button>
                 <button type="button" data-action="give-up">Give up ladder</button>
               </div>`
        }
        <p class="feedback ${state.feedback.kind}" role="status">
          ${state.feedback.text}
        </p>
      </div>
    </div>
  </section>`;
}

const REASON_LINES = {
  floor: "reached the floor",
  stuck: "no way further down",
  crumbled: "crumbled on three strikes",
  "gave-up": "left standing",
};

export function renderEnd(state, best) {
  const grade = runGrade(state);
  const rows = state.results
    .map(
      (result) => `
      <tr>
        <td>${result.start}</td>
        <td>→ ${result.final}</td>
        <td>${result.steps} drops</td>
        <td>${result.hintsUsed} hints, ${result.mistakes} strikes</td>
        <td>${REASON_LINES[result.reason] || result.reason}</td>
        <td class="points">${result.points}</td>
      </tr>`,
    )
    .join("");
  return `
  <section class="card end-card">
    <p class="eyebrow">Run complete in ${elapsedSeconds(state)} seconds</p>
    <div class="grade-row">
      <span class="grade">${grade}</span>
      <div>
        <h1>${state.score} points</h1>
        <p class="tagline">${GRADE_LINES[grade]}</p>
        ${best ? `<p class="best">Best run so far: ${best}</p>` : ""}
      </div>
    </div>
    <table class="results">
      <thead>
        <tr><th>Start</th><th>Finish</th><th>Drops</th><th>Help used</th>
        <th>How it ended</th><th>Points</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <button type="button" class="primary" data-action="again">
      Shrink three new words
    </button>
  </section>`;
}
