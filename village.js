export const spawn = { x: -15, y: 8.5, z: -10, yaw: -Math.PI / 2 };
export const paths = [
  {
    name: 'Amman',
    surface: 'sandstone',
    points: [
      [-14, 8, -6],
      [-22, 8, -3],
      [-29, 9, 8],
      [-40, 9, 13],
      [-50, 9, 16],
      [-51, 9, 19],
    ],
  },
  {
    name: 'Workshop',
    surface: 'stone',
    points: [
      [-17, 8, -11],
      [-22, 8, -16],
      [-26, 8, -23],
    ],
  },
  {
    name: 'Tomo',
    surface: 'sand',
    points: [
      [-10, 8, -7],
      [-11, 7, 0],
      [-11, 7, 8],
    ],
  },
  {
    name: 'Build hall',
    surface: 'brick',
    points: [
      [-5, 8, -7],
      [6, 7, -3],
      [16, 7, -2],
      [26, 7, -3],
      [26, 7, -7],
    ],
  },
  {
    name: 'Pier',
    surface: 'planks',
    points: [
      [-4, 8, -8],
      [6, 7, -3],
      [17, 7, -2],
      [32, 7, -2],
      [43, 7, 2],
      [57, 5, 4],
      [66, 5, 4],
    ],
  },
  {
    name: 'InCube',
    surface: 'stone',
    points: [
      [-5, 8, -12],
      [5, 8, -17],
      [9, 9, -25],
      [6, 7, -36],
      [6, 5, -46],
    ],
  },
  {
    name: 'Lighthouse',
    surface: 'bath',
    points: [
      [-4, 8, -12],
      [5, 8, -17],
      [9, 9, -25],
      [20, 8, -30],
      [22, 7, -45],
      [24, 7, -52],
    ],
  },
  {
    name: 'Sunset hill',
    surface: 'sand',
    points: [
      [-17, 8, -10],
      [-30, 9, -6],
      [-48, 11, -3],
      [-60, 15, 0],
    ],
  },
];
export function routeCells(points) {
  const cells = [];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i];
    const length = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[2] - a[2]));
    for (let j = i === 1 ? 0 : 1; j <= length; j++) {
      const [x, y, z] = a.map((v, k) => Math.round(v + ((b[k] - v) * j) / length));
      cells.push({ x, y, z });
    }
  }
  return cells;
}
export function village({ set, fill, get, tree, ground, H }) {
  const roads = new Map(),
    rails = [];
  function pave(x, y, z, material) {
    const key = x + ',' + z;
    const old = ground(x, z);
    fill(x, y + 1, z, x, Math.max(y + 5, old + 7), z, null);
    fill(x, Math.min(old, y - 3), z, x, y - 1, z, 'dirt');
    set(x, y, z, material);
    H.set(key, y);
    roads.set(key, y);
  }
  for (const path of paths) {
    const cells = routeCells(path.points);
    cells.forEach(({ x, y, z }, i) => {
      const prev = cells[Math.max(i - 1, 0)],
        next = cells[Math.min(i + 1, cells.length - 1)];
      const acrossX = Math.abs(next.z - prev.z) > Math.abs(next.x - prev.x);
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
          const edge = acrossX ? a : b;
          pave(x + a, y, z + b, edge && (x + z) % 4 === 0 ? 'bath' : path.surface);
        }
      if (i > 2 && i < cells.length - 2)
        for (const side of [-2, 2]) rails.push([x + (acrossX ? side : 0), y, z + (acrossX ? 0 : side), i]);
    });
  }
  // The square is a level turning circle, including clear space on either side of the well.
  for (let x = -18; x <= 0; x++)
    for (let z = -15; z <= -5; z++) {
      if (Math.hypot((x + 9) * 0.65, z + 10) < 6.2) pave(x, 8, z, (x + z) % 5 ? 'bath' : 'sandstone');
    }
  const fences = [];
  for (const [x, y, z, i] of rails) {
    if (
      roads.has(x + ',' + z) ||
      Math.hypot(x + 9, z + 10) < 10 ||
      get(x, y + 2, z) ||
      x === 26 ||
      (z === -3 && x > 19 && x < 30)
    )
      continue;
    if (i % 4 === 0) {
      fill(x, Math.min(y + 1, ground(x, z)), z, x, y + 1, z, 'log');
      if (i % 12 === 0) {
        set(x, y + 2, z, 'log');
        set(x, y + 3, z, 'lantern');
      }
    }
    fences.push([x, y, z]);
  }
  // Columned stable, open towards the fountain
  fill(-16, 8, -22, -9, 8, -16, 'planks');
  fill(-16, 9, -22, -9, 13, -16, null);
  for (const x of [-16, -9]) for (const z of [-22, -16]) fill(x, 9, z, x, 13, z, 'log');
  fill(-16, 9, -22, -9, 12, -22, 'planks');
  fill(-16, 13, -16, -9, 13, -16, 'log');
  for (let i = 0; i < 5; i++) for (const x of [-17 + i, -8 - i]) fill(x, 14 + i, -23, x, 14 + i, -15, 'roof');
  for (const x of [-15, -10]) set(x, 12, -16, 'lantern');
  fill(-15, 9, -21, -14, 10, -20, 'yellow');
  // Cottage with a double door, glazed windows and chimney
  fill(-6, 8, -24, 1, 8, -17, 'planks');
  fill(-6, 9, -24, 1, 13, -17, null);
  for (const x of [-6, 1]) fill(x, 9, -24, x, 13, -17, 'bath');
  for (const z of [-24, -17]) {
    fill(-6, 9, z, 1, 13, z, 'bath');
    for (const x of [-6, 1]) fill(x, 9, z, x, 13, z, 'log');
    for (const x of [-5, -4, -1, 0]) fill(x, 10, z, x, 11, z, 'glass');
  }
  fill(-3, 9, -17, -2, 11, -17, null);
  for (let i = 0; i <= 4; i++) {
    fill(-7, 14 + i, -25 + i, 2, 14 + i, -25 + i, 'navy');
    fill(-7, 14 + i, -16 - i, 2, 14 + i, -16 - i, 'navy');
    for (const x of [-6, 1]) fill(x, 14 + i, -24 + i, x, 14 + i, -17 - i, 'planks');
  }
  fill(-5, 14, -22, -5, 19, -22, 'brick');
  fill(-5, 9, -23, -4, 9, -21, 'teal');
  fill(-1, 9, -23, 0, 9, -23, 'planks');
  set(0, 10, -23, 'lantern');
  // Fountain basin, rim and tiered central spout
  for (let x = -2; x <= 2; x++)
    for (let z = -2; z <= 2; z++) {
      if (Math.hypot(x, z) > 2.5) continue;
      set(x - 6, 9, z - 10, Math.abs(x) < 2 && Math.abs(z) < 2 ? 'teal' : 'stone');
    }
  fill(-6, 10, -10, -6, 12, -10, 'sandstone');
  set(-6, 13, -10, 'lantern');
  for (const [x, z] of [
    [-17, 0],
    [3, 0],
    [2, -16],
    [-32, 16],
    [40, -8],
    [48, 8],
  ])
    tree(x, z, 'blossom');
  // Cut through the stands, keeping the path open to mounted players.
  fill(-12, 8, 3, -10, 12, 7, null);
  for (const x of [-13, -9]) {
    fill(x, 8, 4, x, 12, 4, 'navy');
    set(x, 13, 4, 'lantern');
  }
  fill(-13, 12, 4, -9, 12, 4, 'orange');
  // Open the lake bridge and the glass cube at their actual walking height.
  fill(5, 5, -46, 7, 5, -42, 'planks');
  fill(5, 5, -47, 7, 8, -47, null);
  fill(5, 5, -48, 7, 5, -47, 'planks');
  fill(26, 8, -53, 28, 11, -53, null);
  // Raised windows and shutters along the Bath crescent
  for (const x of [-17, -6]) for (const z of [-48, -45]) fill(x, 11, z, x, 13, z, 'glass');
  fill(-13, 9, -42, -11, 11, -42, null);
  fill(-17, 9, -49, -7, 9, -43, 'planks');
  for (const x of [-16, -8]) set(x, 13, -43, 'lantern');
  // Interior fixtures go in after hollowing the hall.
  for (const x of [18, 22, 29, 33]) {
    fill(x, 8, -11, x + 1, 8, -11, 'planks');
    set(x, 9, -11, 'teal');
    set(x, 13, -11, 'lantern');
  }
  for (const x of [19, 23, 29, 33]) fill(x, 10, -20, x + 1, 13, -20, 'glass');
  for (const x of [-56, -48, -40]) {
    const z = x === -56 ? 22 : x === -48 ? 20 : 18;
    set(x + 1, 12, z, 'lantern');
  }
  // ToGO machine beside the small Amman pitch
  fill(-48, 10, 31, -47, 12, 31, 'red');
  set(-48, 11, 31, 'glass');
  set(-47, 11, 31, 'lantern');
  // A stream through the east meadow under a plank bridge.
  for (let z = -16; z <= 17; z++) {
    const x = 49 + Math.round(Math.sin(z * 0.3) * 2);
    for (let a = -2; a <= 2; a++) {
      const bridge = roads.get(x + a + ',' + z);
      fill(x + a, 5, z, x + a, 18, z, null);
      H.set(x + a + ',' + z, bridge ?? 4);
      if (bridge) set(x + a, bridge, z, 'planks');
    }
  }
  // Hillside tunnel with warm light and a hidden cache
  for (let x = -61; x <= -52; x++) {
    fill(x, 10, 5, x, 13, 7, null);
    fill(x, 9, 5, x, 9, 7, 'stone');
    fill(x, 14, 5, x, 14, 7, 'stone');
  }
  set(-60, 10, 6, 'planks');
  set(-59, 12, 5, 'lantern');
  return fences;
}
