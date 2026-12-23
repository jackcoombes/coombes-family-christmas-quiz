// Short, locally synthesised arrangements of traditional public-domain melodies.
// Notes use scientific pitch notation with an optional duration in beats.
const bells = (() => {
  const semitones = { C: 0, D: 2, E: 4, 'F#': 6, F: 5, G: 7, A: 9, B: 11 };
  let context, voice, timer;

  function stop() {
    clearTimeout(timer);
    if (!voice) return;
    const old = voice;
    old.gain.setTargetAtTime(0, context.currentTime, 0.015);
    setTimeout(() => old.disconnect(), 100);
    voice = null;
  }

  function play({ notes, bpm }, done = () => {}) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    context ??= new Audio();
    context.resume();
    stop();
    voice = context.createGain();
    voice.gain.value = 0.32;
    voice.connect(context.destination);
    let t = context.currentTime + 0.05;
    for (const note of notes.split(' ')) {
      const [, name, octave, beats] = note.match(/^([A-G]#?)(\d)?(?::([.\d]+))?$/);
      const distance = semitones[name] - 9 + (Number(octave || 4) - 4) * 12;
      const frequency = 440 * 2 ** (distance / 12);
      const duration = Number(beats || 1) * 60 / bpm;
      // A soft attack, a ringing fundamental and two short, bright overtones.
      for (const [ratio, level, decay] of [[1, .72, 1], [2, .26, .64], [3.01, .11, .35]]) {
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        const release = t + Math.min(1.95, duration + .55) * decay;
        oscillator.frequency.value = frequency * ratio;
        envelope.gain.setValueAtTime(0, t);
        envelope.gain.linearRampToValueAtTime(level, t + .012);
        envelope.gain.exponentialRampToValueAtTime(.0001, release);
        oscillator.connect(envelope).connect(voice);
        oscillator.start(t);
        oscillator.stop(release + .01);
      }
      t += duration;
    }
    timer = setTimeout(() => { stop(); done(); }, (t - context.currentTime + .25) * 1000);
    return true;
  }

  return { play, stop };
})();
