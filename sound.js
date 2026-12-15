// All sources are generated locally, and the audio graph only exists after a click.
let ctx,
  water,
  beat = 0,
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
function score() {
  if (ctx.state !== 'running') return;
  const root = [146.83, 110, 130.81, 98][beat++ % 4];
  for (const ratio of [1, 1.5, 2]) note(root * ratio, 0.017, 9);
  for (const [i, r] of [2, 3, 4.5, 3].entries()) {
    note(root * r, 0.036, 3, 'sine', i * 1.35);
    note(root * r * 2.003, 0.009, 0.75, 'triangle', i * 1.35);
  }
}
export async function toggle(button) {
  if (!ctx) {
    ctx = new AudioContext();
    breeze(310, 0.045);
    water = breeze(1300, 0);
    setInterval(score, 7200);
    await ctx.resume();
    score();
  } else if (ctx.state === 'running') await ctx.suspend();
  else await ctx.resume();
  button.textContent = ctx.state === 'running' ? '♫ Sound on' : '♫ Sound';
  button.setAttribute('aria-pressed', String(ctx.state === 'running'));
}
document.addEventListener(
  'click',
  (e) => {
    if (e.target.closest('button,a')) note(610, 0.037, 0.08, 'triangle');
  },
  true,
);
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
