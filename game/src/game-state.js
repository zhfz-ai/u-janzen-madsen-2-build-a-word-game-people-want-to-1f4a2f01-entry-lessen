// LESSEN's rules as a small state machine. Rendering reads this
// state; every player action goes through a function here, so the
// verdict on a guess is decided in exactly one place.

import { isBankWord, smallestReachable, waysDown } from "./word-bank.js";
import {
  POINTS,
  finishPoints,
  gradeForScore,
  ladderSetForRun,
  stepPoints,
} from "./ladders.js";

export function newRun(runIndex) {
  const starts = ladderSetForRun(runIndex);
  return {
    screen: "play",
    runIndex,
    starts,
    ladderIndex: 0,
    score: 0,
    results: [],
    ladder: newLadder(starts[0]),
    feedback: {
      kind: "info",
      text: `Shrink ${starts[0]}. Delete one letter to make a new word.`,
    },
    startedAt: Date.now(),
    finishedAt: null,
  };
}

function newLadder(start) {
  return {
    start,
    current: start,
    // Each step: the word landed on, and the letter that was dropped
    // to get there, so the staircase can show the ghost of it.
    steps: [{ word: start, dropped: null, droppedAt: -1 }],
    strikes: 0,
    hintsUsed: 0,
    mistakes: 0,
    points: 0,
    over: false,
    endReason: null,
  };
}

export function currentWaysDown(state) {
  return waysDown(state.ladder.current);
}

// Which single deletion turns `from` into `to`, or -1 if none does.
export function deletionIndex(from, to) {
  if (to.length !== from.length - 1) return -1;
  for (let i = 0; i < from.length; i += 1) {
    if (from.slice(0, i) + from.slice(i + 1) === to) return i;
  }
  return -1;
}

function endLadder(state, reason) {
  const ladder = state.ladder;
  ladder.over = true;
  ladder.endReason = reason;
  const bonus = finishPoints(ladder.current);
  ladder.points += bonus;
  state.score += bonus;
  state.results.push({
    start: ladder.start,
    final: ladder.current,
    steps: ladder.steps.length - 1,
    hintsUsed: ladder.hintsUsed,
    mistakes: ladder.mistakes,
    points: ladder.points,
    reason,
  });
  return bonus;
}

export function submitGuess(state, rawGuess) {
  const ladder = state.ladder;
  const guess = rawGuess.trim().toUpperCase();
  if (ladder.over || guess === "") return state;

  const at = deletionIndex(ladder.current, guess);
  if (at === -1) {
    return strike(
      state,
      `${guess} is not ${ladder.current} with one letter deleted. ` +
        `Keep the order, drop exactly one letter.`,
    );
  }
  if (!isBankWord(guess)) {
    return strike(
      state,
      `${guess} drops the ${ladder.current[at]}, but it is not in the ` +
        `word bank. Try a different letter.`,
    );
  }
  if (ladder.steps.some((step) => step.word === guess)) {
    return strike(state, `${guess} is already on this staircase.`);
  }

  const dropped = ladder.current[at];
  ladder.current = guess;
  ladder.steps.push({ word: guess, dropped, droppedAt: at });
  const gained = stepPoints(guess);
  ladder.points += gained;
  state.score += gained;

  const ways = currentWaysDown(state);
  if (guess.length <= 1 || ways.length === 0) {
    const bonus = endLadder(state, guess.length <= 1 ? "floor" : "stuck");
    state.feedback = {
      kind: "good",
      text:
        `${guess} — dropped the ${dropped}. +${gained}, and ` +
        `+${bonus} for finishing at ${guess.length} ` +
        `${guess.length === 1 ? "letter" : "letters"}.`,
    };
  } else {
    state.feedback = {
      kind: "good",
      text:
        `${guess} — dropped the ${dropped}. +${gained}. ` +
        `${ways.length} ${ways.length === 1 ? "way" : "ways"} down from here.`,
    };
  }
  return state;
}

function strike(state, text) {
  const ladder = state.ladder;
  ladder.strikes += 1;
  ladder.mistakes += 1;
  ladder.points -= POINTS.mistakeCost;
  state.score -= POINTS.mistakeCost;
  if (ladder.strikes >= POINTS.strikesPerLadder) {
    const bonus = endLadder(state, "crumbled");
    state.feedback = {
      kind: "bad",
      text:
        `${text} Third strike — the staircase crumbles at ` +
        `${ladder.current}. +${bonus} for getting that far.`,
    };
  } else {
    state.feedback = {
      kind: "bad",
      text:
        `${text} Strike ${ladder.strikes} of ` +
        `${POINTS.strikesPerLadder}, -${POINTS.mistakeCost}.`,
    };
  }
  return state;
}

// A hint names a next word on a branch that reaches the smallest
// possible finish, so it is always worth its cost when stuck.
export function useHint(state) {
  const ladder = state.ladder;
  if (ladder.over) return state;
  const ways = currentWaysDown(state);
  if (ways.length === 0) return state;
  let best = ways[0];
  for (const way of ways) {
    if (smallestReachable(way) < smallestReachable(best)) best = way;
  }
  ladder.hintsUsed += 1;
  ladder.points -= POINTS.hintCost;
  state.score -= POINTS.hintCost;
  state.feedback = {
    kind: "hint",
    text:
      `Hint (-${POINTS.hintCost}): try ${best}. That branch can ` +
      `reach ${smallestReachable(best)} ` +
      `${smallestReachable(best) === 1 ? "letter" : "letters"}.`,
  };
  return state;
}

export function giveUpLadder(state) {
  if (state.ladder.over) return state;
  const bonus = endLadder(state, "gave-up");
  state.feedback = {
    kind: "info",
    text:
      `Left ${state.ladder.current} standing. +${bonus} for ` +
      `shrinking it that far.`,
  };
  return state;
}

export function nextLadder(state) {
  if (state.ladderIndex + 1 >= state.starts.length) {
    state.screen = "end";
    state.finishedAt = Date.now();
    return state;
  }
  state.ladderIndex += 1;
  state.ladder = newLadder(state.starts[state.ladderIndex]);
  state.feedback = {
    kind: "info",
    text:
      `Ladder ${state.ladderIndex + 1} of ${state.starts.length}: ` +
      `shrink ${state.ladder.start}.`,
  };
  return state;
}

export function runGrade(state) {
  return gradeForScore(state.score);
}

export function elapsedSeconds(state) {
  const end = state.finishedAt || Date.now();
  return Math.max(0, Math.round((end - state.startedAt) / 1000));
}
