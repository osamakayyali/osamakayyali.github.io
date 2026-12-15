import * as THREE from 'three';
import { roads, hub, point } from './trails.js';

export function crossroads({ box, solid, flush, caption, scene }, pixels) {
  const X = hub[0],
    stone = 0x86878b,
    silver = 0xc6c6bf,
    chalk = 0xf1e6c7,
    coal = 0x303e47,
    oak = 0x68432c,
    gold = 0xf1b04b,
    pine = 0x285345;
  const light = new THREE.Color(2.4, 1.46, 0.43);
  const random = (n) => Math.abs(Math.sin(n * 94.62) * 22384.37) % 1;
  function lamp(x, z, y = 8.5) {
    box(x, y + 0.93, z, 0.35, 1.86, 0.35, oak);
    box(x, y + 1.83, z, 0.69, 0.18, 0.69, coal);
    box(x, y + 2.36, z, 0.6, 0.93, 0.6, light);
    box(x, y + 2.93, z, 0.82, 0.22, 0.82, coal);
    box(x, y + 3.1, z, 0.36, 0.21, 0.36, gold);
  }
  function spruce(x, z, h) {
    solid(x, 11, z, 1, 5, 1, oak);
    for (let i = 0; i < h; i++) {
      const r = Math.max(0.5, Math.floor((h - i) * 0.37) + (i % 3 === 0 ? 0.8 : 0));
      const c = [0x214c38, 0x326242, 0x49783f, 0x639341][(i + Math.abs(x)) % 4];
      box(x, 11 + i, z, r * 2, 1.23, r, c);
      box(x, 11 + i + 0.05, z, r, 1.28, r * 2, c);
    }
  }
  // The entrance is a short, roofed passage with a walkable approach.
  for (let j = 14; j < 68; j++) {
    for (let i = -3; i <= 3; i++) {
      box(
        X + i,
        8.53,
        j,
        0.99,
        0.08,
        0.99,
        Math.abs(i) === 3 ? coal : [0xd3b575, 0xdfc38a, 0xbfa77b][Math.floor(random(j * 19 + i) * 3)],
      );
    }
    for (const sign of [-1, 1]) {
      if (j % 5 === 0) lamp(X + sign * 4, j);
      if (j >= 32) {
        box(X + sign * 4, 9.22, j, 0.25, 0.22, 1, oak);
        if (j % 2 === 0) box(X + sign * 4, 9.12, j, 0.4, 1.4, 0.4, oak);
      }
    }
  }
  for (const side of [-1, 1]) {
    for (let k = 3; k <= 33; k++) {
      const x = X + side * k;
      const h = k < 8 ? 9 : 5 + Math.floor(random(k) * 2) + Math.floor((k - 7) / 5);
      solid(x, 8.5 + h / 2, 28, 1, h, 4.99, k % 3 === 0 ? 0x777a7b : stone);
      box(x, 8.55 + h, 28, 1, 1, 5.5, silver);
      if (k % 2 === 0) box(x, 9.5 + h, 28, 1, 1.1, 5.5, coal);
      if (k > 8 && k % 4 === 0) box(x, 8.5 + h / 2, 30.64, 1.13, h, 1.34, 0x626a70);
    }
    for (const k of [7, 17]) {
      const x = X + side * k,
        h = k === 7 ? 12 : 10;
      solid(x, 8.5 + h / 2, 28, 5, h, 7, 0x656970);
      for (let j = 0; j < h; j++)
        for (let dx = -2; dx <= 2; dx++)
          box(
            x + dx,
            9 + j,
            31.53,
            0.978,
            0.97,
            0.19,
            [stone, 0x8f9090, 0x989590][Math.floor(random(j * 9 + dx) * 3)],
          );
      for (const j of [9, 12, h + 8]) box(x, j, 28, 5.64, 0.52, 7.66, coal);
      for (const dx of [-2, 0, 2]) box(x + dx, h + 9, 31, 1.05, 1.48, 1.34, silver);
      box(x, 8 + h * 0.64, 31.69, 1.86, h * 0.6, 0.21, pine);
      for (let d = -2; d <= 2; d++)
        box(x, 8 + h * 0.66 + 0.42 * d, 31.86, 0.42 * (3 - Math.abs(d)), 0.43, 0.16, gold);
      for (const dx of [-1.69, 1.69]) lamp(x + dx, 31.9, 10);
      if (k === 17) {
        box(x, h + 11, 28, 0.22, 5, 0.22, oak);
        for (let a = 0; a < 5; a++)
          box(
            x + side * (a + 0.5) * 0.72,
            h + 12 - a * 0.09,
            28 + 0.28 * Math.sin(a),
            0.78,
            1.72,
            0.36,
            pine,
          );
      }
    }
    for (let j = 0; j < 7; j++) {
      const x = X + side * (j < 5 ? 3 : 3 - (j - 4));
      box(x, 9 + j, 30.67, 1.1, 1, 0.52, silver);
      box(x, 9 + j, 30.98, 0.79, 0.79, 0.12, coal);
      box(x, 9 + j, 31.06, 0.56, 0.56, 0.13, chalk);
    }
    for (let i = 0; i < 16; i++)
      spruce(
        X + side * (10 + Math.round(random(1 + i) * 19)),
        34 + Math.round(random(30 + i) * 22),
        5 + (i % 6),
      );
    for (let i = 0; i < 230; i++) {
      const x = X + side * (4.6 + random(i + 12) * 14),
        z = 32 + random(500 + i) * 22;
      box(x, 8.76, z, 0.13, 0.59, 0.12, 0x56833c);
      if (i % 3 === 0) box(x, 9.12, z, 0.31, 0.27, 0.31, [0xffdc56, 0xff6042, 0xfaf6da][(i % 7) % 3]);
    }
  }
  solid(X, 16, 28, 5, 3, 5, stone);
  box(X, 17.64, 28, 13, 0.48, 6.4, coal);
  box(X, 15.46, 30.8, 3.01, 0.94, 0.72, silver);
  box(X, 15.43, 31.27, 0.65, 0.65, 0.28, light);
  // Share Blender's actual letter cells with the floating stone inscription.
  const width = Math.max(...pixels.map(([u]) => u)),
    scale = 0.405;
  const rim = new Set();
  for (const [u, v] of pixels) {
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) rim.add((u + dx) * 16 + v + dy + 2);
    box(
      X + (u - width / 2) * scale,
      21.6 + v * scale,
      30.8,
      scale * 0.985,
      scale * 0.985,
      1.34,
      v > 3 ? 0xfff8dd : 0xc6c5bc,
    );
  }
  for (const value of rim) {
    const u = Math.floor(value / 16),
      v = value - u * 16 - 2;
    box(X + (u - width / 2) * scale, 21.6 + v * scale, 30.15, scale, scale, 0.8, 0x202531);
  }
  flush();
  // A compass rose, signposts and seven different skylines.
  for (let x = -14; x <= 14; x++)
    for (let z = -14; z <= 14; z++) {
      const r = Math.hypot(x, z);
      if (r > 14.5) continue;
      const star =
        (Math.abs(x) <= 1 && Math.abs(z) < 7) ||
        (Math.abs(z) <= 1 && Math.abs(x) < 7) ||
        Math.abs(x) + Math.abs(z) === 5;
      box(
        X + x,
        8.53,
        z,
        0.994,
        0.085,
        0.994,
        star ? gold : r > 12 ? coal : r < 7 ? 0x304d53 : (x + z) % 2 === 0 ? 0xc2b297 : 0xb4a48c,
      );
    }
  for (const side of [-1, 1]) {
    const x = X + side * 4,
      z = 4;
    solid(x, 11, z, 1, 5, 1, oak);
    box(x, 14, z, 0.68, 0.87, 0.68, light);
    box(x, 14.58, z, 1, 0.24, 1, coal);
    const lines =
      side === -1
        ? ['← AMMAN', '← AQ LAB', '↖ BE HALL', '↑ TOMO']
        : ['BATH ↗', 'INCUBE →', 'CINEMA →', 'PIER · MAP'];
    lines.forEach((line, i) => {
      const y = 13.06 - i * 1.01;
      box(x, y, z, 5.64, 0.96, 1.07, 0x4e2b1b);
      caption(x, y, z + 0.552, 5.49, 0.84, line, '#744429', '#fff0bf');
    });
  }
  for (const road of roads) {
    const { angle: a, color: c, id } = road;
    function b(d, s, y, w, h, l, col) {
      const [x, z] = point(road, d, s);
      box(x, y, z, w, h, l, col, -a);
    }
    for (let d = 8; d <= 34; d++) {
      for (let s = -2; s <= 2; s++) {
        b(d, s, 8.61, 1, 0.11, 1, Math.abs(s) === 2 ? c : (d + s) % 2 ? 0xb49769 : 0xd6bb88);
      }
      if (d % 5 === 0 && d < 30) {
        for (const s of [-1, 1]) {
          b(d, s * 0.42, 8.692, 0.71, 0.05, 0.42, chalk);
          b(d - 0.38, s * 0.96, 8.692, 0.57, 0.05, 0.42, chalk);
          lamp(...point(road, d, s * 3.2));
        }
      }
      if (d >= 15)
        for (const s of [-1, 1]) {
          b(d, s * 3.2, 9.3, 0.24, 0.22, 1, oak);
          if (d % 2 === 0) b(d, s * 3.2, 9, 0.34, 1.38, 0.38, oak);
        }
    }
    const m =
      id === 'cinema'
        ? 0x2d2433
        : id === 'amman'
          ? 0xe0bb82
          : id === 'be'
            ? 0xa05539
            : id === 'workshop'
              ? chalk
              : coal;
    for (const side of [-1, 1]) {
      for (let j = 0; j < 7; j++) b(32, side * 3.4, 9 + j, 1.55, 0.99, 2.3, j % 3 === 0 ? c : m);
      for (let k = 0; k < 4; k++) b(32, side * (5 + k), 11, 1.3, 5, 2.6, m);
      b(31, side * 6.5, 11.36, 3.8, 2.5, 0.9, 0x253a46);
      for (let j = -1; j <= 1; j++) b(30.5, side * 6.5 + j, 11.38, 0.55, 1.94, 0.17, light);
      const tower = id === 'cinema' ? 9 : id === 'be' ? 7 : 5;
      for (let j = 0; j < tower; j++)
        b(33, side * 7, 14 + j, Math.max(0.65, 5 - j), 1.1, Math.max(0.9, 5 - j), j % 2 ? m : c);
      if (id === 'tomo') {
        b(32, side * 9, 15, 0.35, 13, 0.35, coal);
        for (let j = 0; j < 5; j++) b(32, side * 9 + j * 0.58 - 1.16, 21, 0.49, 1.31, 0.5, light);
      }
      if (id === 'workshop') for (let j = 0; j < 4; j++) b(30, side * (5 + j), 11, 0.4, 5, 0.7, chalk);
      if (id === 'cinema')
        for (let j = 0; j < 5; j++)
          b(30, side * 4.45, 9 + j, 0.22, 0.92, 0.3, new THREE.Color(3, 0.17, 0.03));
      for (let j = 0; j < 8; j++) {
        const [x, z] = point(road, 17 + j * 2.7, side * (6 + random(j + 4) * 3));
        if (Math.hypot(x - X, z - 28) > 12 && j % 2 === 0) spruce(Math.round(x), Math.round(z), 5 + (j % 5));
      }
    }
    b(32, 0, 15, 9, 2.3, 2.45, m);
    b(32, 0, 16.3, 10, 0.42, 2.95, c);
    b(32, 0, 17.1, 6, 0.98, 2.3, m);
    b(32, 0, 8.73, 5, 0.26, 2, c);
    const [sx, sz] = point(road, 30.74);
    caption(sx, 15.24, sz, 8.9, 1.95, road.title.toUpperCase()).rotation.y = -a;
    const [tx, tz] = point(road, 30.67);
    caption(tx, 13.86, tz, 8.6, 0.82, road.label, '#243a43').rotation.y = -a;
    for (let j = 0; j < 5; j++) b(33 + j * 0.34, 0, 11, 5.5, 5 - j * 0.6, 0.3, j % 2 ? c : 0x224653);
  }
  flush();
  const dust = new THREE.InstancedMesh(
    new THREE.BoxGeometry(),
    new THREE.MeshBasicMaterial({ color: light }),
    roads.length * 24,
  );
  dust.frustumCulled = false;
  scene.add(dust);
  const matrix = new THREE.Matrix4();
  return (t, camera) => {
    dust.visible = Math.abs(camera.x - X) < 100;
    if (!dust.visible) return;
    roads.forEach((road, j) => {
      for (let k = 0; k < 24; k++) {
        const f = (random(k) + t * 0.22) % 1;
        const [x, z] = point(road, 31 + Math.sin(k + t) * 0.76, (random(k + 28) - 0.5) * 4.9);
        const r = Math.sin(f * Math.PI) * 0.14;
        dust.setMatrixAt(j * 24 + k, matrix.makeScale(r, r, r).setPosition(x, 8.7 + f * 5, z));
      }
    });
    dust.instanceMatrix.needsUpdate = true;
  };
}
