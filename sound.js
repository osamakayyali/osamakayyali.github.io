// The soundtrack streams separately from the generated movement and water sounds.
let ctx,
  water,
  distance = 0;
function note(hz, volume, length, type = 'sine', delay = 0) {
  if (!ctx || ctx.state === 'suspended') return;
  const osc = ctx.createOscillator(),
    gain = ctx.createGain(),
    t = ctx.currentTime + delay;
  osc.type = type;
  osc.frequency.value = hz;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + Math.min(length * 0.1, 0.35));
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length);
}
function breeze(freq, level) {
  const noise = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    gain = ctx.createGain();
  noise.buffer = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate);
  const samples = noise.buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  gain.gain.value = level;
  noise.loop = true;
  noise.connect(filter).connect(gain).connect(ctx.destination);
  noise.start();
  return gain.gain;
}
export function setupSound(button, music) {
  const preference = 'osamas-craft.sound';
  let enabled = true;
  try {
    enabled = localStorage.getItem(preference) !== 'off';
  } catch { /* Storage may be disabled. */ }
  music.volume = 0.32;

  function sync() {
    button.querySelector('span').textContent = enabled ? 'Sound on' : 'Sound off';
    button.title = (enabled ? 'Mute sound' : 'Turn sound on') + ' · ' + music.title;
    button.setAttribute('aria-pressed', String(enabled));
    if (!enabled || document.hidden) {
      music.pause();
      ctx?.suspend();
      return;
    }
    if (ctx && ctx.state !== 'running') ctx.resume();
    if (music.paused && !music.error) {
      music.play().catch(error => {
        // Browsers may require a tap before audible playback.
        if (!['NotAllowedError', 'AbortError'].includes(error.name)) console.warn('Music unavailable', error);
      });
    }
  }

  function activate(event) {
    if (!enabled || button.contains(event.target) || event.repeat) return;
    if (!ctx && window.AudioContext) {
      ctx = new AudioContext();
      breeze(310, 0.045);
      water = breeze(1300, 0);
    }
    if (music.paused || ctx?.state !== 'running') sync();
  }
  button.onclick = () => {
    enabled = !enabled;
    try {
      localStorage.setItem(preference, enabled ? 'on' : 'off');
    } catch { /* Keep the choice for this visit. */ }
    sync();
  };
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('keydown', activate, true);
  document.addEventListener('pointerup', activate, true);
  document.addEventListener('click', e => {
    if (enabled && !button.contains(e.target) && e.target.closest('button,a')) note(610, 0.037, 0.08, 'triangle');
  }, true);
  sync();
}
export function movement(dt, body, wasGround, material, speed) {
  if (!ctx || ctx.state !== 'running') return;
  water.setTargetAtTime(Math.max(0, 1 - Math.abs(body.p.y - 4) / 3) * 0.066, ctx.currentTime, 0.25);
  if (wasGround && !body.onGround && body.v.y > 0) note(286, 0.04, 0.19);
  if (!wasGround && body.onGround) note(79, 0.09, 0.24, 'triangle');
  if (!body.onGround && !body.swimming) return;
  distance += speed * dt;
  if (distance > 2.1) {
    distance = 0;
    if (body.riding) return hoof();
    const tone = body.swimming
      ? 440
      : material === 'planks'
        ? 188
        : material === 'sand'
          ? 76
          : /grass|pitch/i.test(material)
            ? 103
            : 246;
    note(tone + Math.random() * 14, 0.042, 0.14, 'triangle');
  }
}

export function whistle() {
  note(940, 0.04, 0.29);
  note(1210, 0.03, 0.33, 'sine', 0.12);
}
export function hoof() {
  note(118, 0.075, 0.13, 'triangle');
  note(78, 0.061, 0.11, 'triangle', 0.08);
}
