import { hub } from './trails.js';
import { FACES } from './faces.js';
export const tiles = ['grassTop', 'grassSide', 'sand', 'stone', 'log', 'leaves'];
function hash(x, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ 1337;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function noise(x, z, size) {
  x /= size;
  z /= size;
  const i = Math.floor(x),
    j = Math.floor(z);
  const smooth = (t) => t * t * (3 - 2 * t);
  const u = smooth(x - i),
    v = smooth(z - j);
  const row = (y) => hash(i, y) * (1 - u) + hash(i + 1, y) * u;
  return row(j) * (1 - v) + row(j + 1) * v;
}
export function column(x, z) {
  // A level approach opens into the meeting square, ringed by stepped hills.
  if (Math.abs(x-hub[0])<96 && Math.abs(z-10)<96) {
    const d=Math.hypot(x-hub[0],z-10);
    if(d<82){
      const shoulder = Math.min(1, Math.max(0, (Math.abs(x - hub[0]) - 7) / 10));
      const flat = 46 + (z > 48 ? 13 * (1 - shoulder) : 0);
      const slope = Math.max(0, Math.min(1, (d - flat) / 18));
      const h=8+Math.floor(slope*(7+24*noise(x,z,12)))
      return {h,kind: d<flat+1?'plains':'forest'}
    }
  }
  // Film island. Keep the approach and all three walking routes clear.
  if (z < -98 && z > -280 && Math.abs(x) < 120) {
    const d = Math.hypot(Math.max(0, Math.abs(x) - 52) / 46, (z + 190) / 64);
    if (d < 1.36) {
      if (d > 1.06) return {h: 0,kind: 'ocean'};
      if (d > 1) return {h: 5,kind: 'beach'};
      const slope = Math.min(1, Math.max(0, (-z-205)/22));
      const h = 6 + Math.floor(slope * (5 + 32*noise(x,z,13)));
      return {h,kind: h>6?'hills':'plains'};
    }
  }
  // A low channel keeps the sunset visible from the end of the pier.
  const channel =
    x > 75 ? Math.min(1, Math.max(0, (Math.abs(z - 4) - 30) / 32 + (x - 220 > 0 ? (x - 220) / 40 : 0))) : 1;
  const coast = channel * Math.min(1, Math.max(0, (Math.hypot(x, z) - 91) / 36));
  const ridge = noise(x, z, 57);
  const h = Math.round(coast * (ridge * 17 + Math.max(0, ridge - 0.62) * 41 + noise(x, z, 16) * 4 - 5));
  const kind =
    h < 4
      ? 'ocean'
      : h <= 5
        ? 'beach'
        : h >= 14
          ? 'hills'
          : noise(x + 645, z, 32) > 0.48
            ? 'forest'
            : 'plains';
  return { h, kind };
}
export function chunk(cx, cz) {
  const cells = new Uint8Array(18 * 18 * 48);
  const index = (x, y, z) => ((x + 1) * 18 + z + 1) * 48 + y;
  const pos = [],
    uv = [],
    color = [],
    idx = [];
  for (let i = -2; i < 18; i++)
    for (let j = -2; j < 18; j++) {
      const x = cx * 16 + i,
        z = cz * 16 + j;
      const { h, kind } = column(x, z);
      if (h < 4) continue;
      if (i >= -1 && j >= -1)
        for (let y = 4; y <= h; y++) cells[index(i, y, j)] = h <= 5 ? 3 : y === h ? 1 : 4;
      if (kind === 'forest' && hash(x, z) < 0.045) {
        for (let y = 1; y <= 4; y++) cells[index(i, h + y, j)] = 5;
        for (let a = i - 1; a <= i + 1; a++)
          for (let b = j - 1; b <= j + 1; b++)
            if (a >= -1 && b >= -1 && a <= 16 && b <= 16)
              for (let y = 4; y <= 5; y++) cells[index(a, h + y, b)] = 6;
      }
    }
  for (let x = 0; x < 16; x++)
    for (let z = 0; z < 16; z++)
      for (let y = 4; y < 46; y++) {
        const block = cells[index(x, y, z)];
        if (!block) continue;
        FACES.forEach(({ d, c }, f) => {
          if ((f === 2 && y === 4) || cells[index(x + d[0], y + d[1], z + d[2])]) return;
          const base = pos.length / 3,
            tile = block === 1 && f !== 3 ? 1 : block - 1;
          const shade = [0.43, 1.2, 0.29, 0.94, 0.58, 0.74][f];
          for (const [a, b, k, u, v] of c) {
            pos.push(x + a - 0.5, y + b - 0.5, z + k - 0.5);
            uv.push((tile + (u ? 0.999 : 0.001)) / tiles.length, v);
            color.push(shade, shade * 0.84, shade * 0.77);
          }
          idx.push(base, base + 1, base + 2, base + 2, base + 1, base + 3);
        });
      }
  return {
    cx,
    cz,
    cells,
    pos: new Float32Array(pos),
    uv: new Float32Array(uv),
    color: new Float32Array(color),
    idx: new Uint32Array(idx),
  };
}
