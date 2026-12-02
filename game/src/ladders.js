// The ladders a run is played on, and what each move is worth.
// A run is three ladders. Sets rotate so replaying meets new words,
// and every start below can reach two letters or fewer, but only
// down some of its branches: choosing which letter to sacrifice is
// the game.

export const LADDER_SETS = [
  ["PLANET", "HEART", "STRING"],
  ["BRIDGE", "BREAD", "BRAIN"],
  ["LEATHER", "STONE", "DREAM"],
  ["CASTLE", "CHARM", "STREAM"],
  ["ORANGE", "COAST", "SPRING"],
  ["DREAMY", "HONEY", "STORY"],
];

export const POINTS = {
  // Landing on a word of length n scores 10 * n.
  perLetter: 10,
  // Finishing a ladder: the smaller the final word, the bigger it is.
  finishBonus: { 1: 100, 2: 60, 3: 30, 4: 10 },
  hintCost: 20,
  mistakeCost: 5,
  strikesPerLadder: 3,
};

export function ladderSetForRun(runIndex) {
  return LADDER_SETS[runIndex % LADDER_SETS.length];
}

export function stepPoints(word) {
  return POINTS.perLetter * word.length;
}

export function finishPoints(word) {
  return POINTS.finishBonus[word.length] || 0;
}

export function gradeForScore(score) {
  if (score >= 620) return "S";
  if (score >= 520) return "A";
  if (score >= 400) return "B";
  if (score >= 260) return "C";
  return "D";
}

export const GRADE_LINES = {
  S: "Every staircase reached the floor. Nothing wasted.",
  A: "Nearly every word shrank to almost nothing.",
  B: "Solid shrinking. A branch or two still hides a shorter way down.",
  C: "The words got smaller. The smallest ones are still down there.",
  D: "Big words, mostly intact. Sacrifice a different letter next run.",
};
