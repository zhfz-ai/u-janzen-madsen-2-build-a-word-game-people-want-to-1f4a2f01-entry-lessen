// Small WebAudio blips, made in code: no audio files to load.
// A good drop pops higher the smaller the word gets; a strike thuds.

let context = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(frequency, seconds, type = "sine", gainValue = 0.08) {
  if (muted) return;
  try {
    context = context || new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(gainValue, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      context.currentTime + seconds,
    );
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + seconds);
  } catch {
    // Sound is decoration; a browser without it still plays the game.
  }
}

export function playDrop(wordLength) {
  tone(620 - wordLength * 55, 0.16, "triangle");
}

export function playStrike() {
  tone(150, 0.22, "square", 0.05);
}

export function playFinish() {
  tone(523, 0.18, "triangle");
  setTimeout(() => tone(659, 0.18, "triangle"), 120);
  setTimeout(() => tone(784, 0.3, "triangle"), 240);
}
