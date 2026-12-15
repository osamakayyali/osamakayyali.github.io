import * as THREE from 'three';
import { whistle } from './sound.js';

// One instanced draw for all timber, flowers and articulated animal parts.
export function villageLife(scene, fences, ground, body, walk, reduced) {
  const boxes = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial(), 5000);
  boxes.frustumCulled = false;
  scene.add(boxes);
  const matrix = new THREE.Object3D(),
    color = new THREE.Color();
  let count = 0;
  function box(x, y, z, w, h, d, tint, parent) {
    matrix.position.set(x, y, z);
    matrix.scale.set(w, h, d);
    matrix.updateMatrix();
    if (parent) matrix.matrix.premultiply(parent);
    boxes.setMatrixAt(count, matrix.matrix);
    boxes.setColorAt(count++, color.set(tint));
  }
  const rails = new Map(fences.map(([x, y, z]) => [x + ',' + z, y]));
  for (const [key, y] of rails) {
    const [x, z] = key.split(',').map(Number);
    for (const [dx, dz] of [
      [1, 0],
      [0, 1],
    ]) {
      const neighbor = rails.get(x + dx + ',' + (z + dz));
      if (neighbor === undefined || Math.abs(y - neighbor) > 1) continue;
      for (const height of [0.76, 1.19])
        box(
          x + dx * 0.5,
          (y + neighbor) * 0.5 + height,
          z + dz * 0.5,
          dx || 0.16,
          0.17,
          dz || 0.16,
          0x996339,
        );
    }
  }
  for (const [x, z] of [
    [-15, -6],
    [-12, -14],
    [-5, -14],
    [-2, -5],
    [-16, -13],
    [0, -12],
    [-19, -7],
    [-44, 27],
    [15, -5],
    [38, 1],
  ]) {
    const y = ground(x, z) + 0.5;
    box(x, y + 0.18, z, 1.85, 0.36, 0.83, 0x714628);
    for (let i = -2; i <= 2; i++) {
      const stem = 0.58 + Math.abs(i) * 0.08;
      box(x + i * 0.34, y + stem - 0.15, z, 0.1, 0.42, 0.11, 0x54863a);
      box(x + i * 0.34, y + stem + 0.07, z, 0.25, 0.23, 0.22, i % 2 ? 0xffbb21 : 0xfff6dc);
    }
  }
  // Small campfire with crossed logs and a bed of glowing embers.
  box(-1, 8.68, -14, 1.35, 0.3, 0.46, 0x603821);
  box(-1, 8.7, -14, 0.46, 0.34, 1.35, 0x603821);
  // Rooftop water tanks, limestone parapets, deep window recesses and timber shutters.
  for (const [x, z, w, d, h] of [
    [-56, 22, 6, 5, 4],
    [-48, 20, 5, 6, 6],
    [-56, 31, 5, 5, 5],
    [-40, 18, 6, 5, 3],
  ]) {
    const roof = 10.5 + h;
    for (const edge of [0, d]) box(x + w / 2, roof + 0.22, z + edge, w + 0.9, 0.44, 0.32, 0xe9c486);
    for (const edge of [0, w]) box(x + edge, roof + 0.22, z + d / 2, 0.32, 0.44, d + 0.9, 0xe9c486);
    box(x + 1, roof + 0.68, z + 1, 1.45, 1.36, 1.5, 0x394a50);
    box(x + 1, roof + 1.41, z + 1, 1.5, 0.16, 1.55, 0x182629);
    for (let y = 11.6; y < roof - 1; y += 2.5) {
      for (const offset of [1, w - 1]) {
        box(x + offset, y, z + d + 0.53, 1.35, 1.54, 0.13, 0x57452f);
        box(x + offset, y, z + d + 0.62, 1.02, 1.24, 0.12, 0x1b4149);
        box(x + offset, y, z + d + 0.72, 0.09, 1.31, 0.13, 0xd2a263);
        box(x + offset, y - 0.8, z + d + 0.7, 1.68, 0.14, 0.38, 0xc08749);
        box(x + w + 0.54, y, z + offset, 0.12, 1.52, 1.26, 0x19373d);
        box(x + w + 0.66, y + 0.76, z + offset, 0.53, 0.15, 1.55, 0x9e622c);
      }
    }
  }
  for (let i = 0; i < 10; i++) {
    box(
      -58 + i * 0.72,
      15.75 + Math.pow(i - 5, 2) * 0.023,
      28,
      0.68,
      0.24,
      0.18,
      i % 2 ? 0xfac352 : 0x31675d,
    );
  }
  // Visible-facing fixtures on the pitch side of the vending machine
  box(-47.5, 11, 31.55, 1.69, 2.54, 0.17, 0x152935);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      box(
        -48 + i * 0.36,
        11.9 - j * 0.47,
        31.68,
        0.22,
        0.34,
        0.11,
        [0xf26d27, 0x77d1d0, 0xfcd459][(i + j) % 3],
      );
  box(-47.5, 10.22, 31.66, 1.2, 0.28, 0.11, 0x070e17);
  // The reverse of the stadium scoreboard doubles as a village welcome sign.
  for (const x of [-5, 9]) box(x, 10.28, 2, 0.46, 5, 0.56, 0x37454b);
  for (const y of [12.68, 18.32]) box(2, y, 1.4, 17, 0.3, 0.22, 0xf79935);
  for (let x = 20; x <= 32; x += 4) {
    box(x, 11, -5.42, 2.4, 0.33, 0.35, 0xd6ac72);
  }
  // The stream crosses the pier road. A short cascade feeds the upper bank.
  const cascadeX = 49 + Math.round(Math.sin(-16 * 0.3) * 2);
  for (let i = -2; i <= 2; i++) {
    const top = ground(cascadeX + i, -17) + 0.5;
    if (top > 4.5) box(cascadeX + i, (top + 4.45) / 2, -16.29, 1, top - 4.45, 0.51, 0x5daec4);
  }
  const fixed = count;
  const horse = new THREE.Object3D();
  horse.position.set(-14.8, 8.5, innerWidth<650?-12.45:-13.72);
  horse.rotation.y = 1.53;
  const head = new THREE.Object3D();
  const near = () => body.p.distanceTo(horse.position) < 3.9;
  function mount() {
    if (body.riding) {
      // Leave the horse at a safe adjacent resting point when the rider gets off.
      for (const side of [1, -1]) {
        const x = body.p.x + side * Math.cos(walk.yaw) * 2,
          z = body.p.z - side * Math.sin(walk.yaw) * 2;
        if (Math.abs(ground(Math.round(x), Math.round(z)) + 0.5 - body.p.y) < 0.2) {
          horse.position.set(x, body.p.y, z);
          break;
        }
      }
      body.riding = false;
      return;
    }
    if (!near() || body.swimming || !body.canRide()) return;
    body.flying = false;
    body.riding = true;
    walk.first = false;
    walk.front = false;
    walk.landing = null;
  }
  function call() {
    if (body.riding || body.swimming || !body.onGround || !body.canRide()) return;
    whistle();
    horse.position.copy(body.p);
    horse.rotation.y = walk.heading;
    mount();
  }
  let fedUntil = 0;
  function paintHorse(t) {
    if (body.riding) {
      horse.position.copy(body.p);
      horse.rotation.y = walk.heading;
    }
    horse.updateMatrix();
    const part = (...args) => box(...args, horse.matrix);
    const stride = body.riding ? Math.min(1, Math.hypot(body.v.x, body.v.z) / 7) : 0;
    const swing = Math.sin(t * 12) * stride;
    const brown = 0x824328,
      dark = 0x33231c,
      leather = 0x46291b;
    part(0, 1.12, 0, 0.86, 0.83, 1.78, brown);
    part(0, 1.49, -0.08, 0.95, 0.22, 1.12, 0xf28225);
    part(0, 1.63, -0.12, 0.83, 0.17, 0.87, leather);
    part(0, 1.39, -0.1, 0.99, 0.45, 0.17, dark);
    part(0, 1.6, 0.65, 0.55, 1, 0.59, brown);
    part(0, 1.81, 0.36, 0.33, 0.76, 0.16, dark);
    head.position.set(0, 2.04 + Math.sin(t * 1.6) * 0.04, 0.85);
    head.rotation.x = performance.now() < fedUntil ? 0.65 : 0.12 + swing * 0.08;
    head.updateMatrix();
    head.matrix.premultiply(horse.matrix);
    const face = (...args) => box(...args, head.matrix);
    face(0, 0.02, 0.08, 0.63, 0.66, 0.69, brown);
    face(0, -0.15, 0.48, 0.55, 0.39, 0.42, 0xb8794b);
    face(0, -0.15, 0.49, 0.59, 0.44, 0.1, leather);
    face(0, 0.07, 0.44, 0.14, 0.41, 0.05, 0xffdfb2);
    for (const s of [-1, 1]) {
      face(s * 0.22, 0.43, -0.04, 0.14, 0.28, 0.19, brown);
      face(s * 0.317, 0.08, 0.19, 0.045, 0.115, 0.115, 0x120e0c);
      face(s * 0.15, -0.09, 0.69, 0.09, 0.07, 0.03, dark);
      for (const f of [-1, 1]) {
        const z = f * 0.59 + s * f * swing * 0.29;
        const lift = Math.max(0, s * f * swing) * 0.23;
        part(s * 0.27, 0.54 + lift, z, 0.27, 0.86, 0.31, brown);
        part(s * 0.27, 0.12 + lift, z, 0.28, 0.24, 0.34, dark);
      }
    }
    part(Math.sin(t * 2) * 0.12, 0.9, -0.98, 0.22, 1.07, 0.25, dark);
  }
  const signs = [];
  function board(x, y, z, angle, lines) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = lines.length * 80 + 24;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#392619';
    ctx.fillRect(0, 0, 512, canvas.height);
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px Silkscreen, monospace';
    lines.forEach((line, i) => {
      ctx.fillStyle = i % 2 ? '#744425' : '#83502b';
      ctx.fillRect(5, 9 + i * 80, 502, 75);
      ctx.fillStyle = '#fff0bd';
      ctx.fillText(line, 256, 65 + i * 80, 480);
    });
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.magFilter = THREE.NearestFilter;
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.45, (3.45 * canvas.height) / 512),
      new THREE.MeshBasicMaterial({ map }),
    );
    sign.position.set(x, y, z);
    sign.rotation.y = angle;
    sign.translateZ(0.16);
    sign.userData.post = [x, y, z];
    scene.add(sign);
    signs.push(sign);
  }
  document.fonts.load('bold 44px Silkscreen').then(() => {
    board(2, 15.5, 1.34, Math.PI, ['OSAMA KAYYALI', 'AMMAN FC']);
    signs.at(-1).scale.setScalar(3.35);
    board(-9, 10.42, -7.1, -2.06, ['← INCUBE', '↑ PIER', 'TOMO →', 'AMMAN ↘']);
    board(-9.7, 10.38, -13.2, -1.04, ['← STABLES', '← BATH', 'HALL ↑']);
    board(-11, 12.05, 3.46, Math.PI, ['TOMO']);
    board(26, 12.12, -5.43, 0, ['BUILD NIGHT']);
    board(-47.5, 12.94, 31.6, 0, ['ToGO']);
    board(-48, 13, 30.45, Math.PI, ['ToGO']);
    board(6, 10, -46.46, 0, ['TESERA']);
    board(-12, 13.12, -15.43, 0, ['STABLES']);
    board(-24, 10.6, -5, 1.57, ['← BATH', 'AMMAN →']);
  });
  const falls = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 2.91, 1.22),
    new THREE.MeshBasicMaterial({ color: 0x59c8e5, transparent: true, opacity: 0.72 }),
  );
  falls.position.set(-6, 11, -10);
  scene.add(falls);
  const pool = new THREE.Mesh(new THREE.BoxGeometry(3, 0.18, 3), falls.material);
  pool.position.set(-6, 9.57, -10);
  scene.add(pool);
  return {
    mount,
    call,
    near,
    horse,
    feed() {
      fedUntil = performance.now() + 1500;
    },
    update(time) {
      const t = reduced ? 0 : time;
      count = fixed;
      paintHorse(t);
      for (const sign of signs) {
        const [x, y, z] = sign.userData.post;
        box(x, y - 1, z, 0.18, 2, 0.18, 0x674324);
      }
      for (let i = 0; i < 30; i++) {
        const u = (t * 0.76 + i * 0.23) % 1;
        const a = i * 2.4,
          r = 0.65 + u * 0.79;
        box(-6 + Math.sin(a) * r, 12.4 - u * u * 2.7, -10 + Math.cos(a) * r, 0.094, 0.29, 0.094, 0xbbeef5);
      }
      for (let i = 0; i < 8; i++) {
        const u = (i / 8 + t * 0.21) % 1;
        box(-5 + u * 0.9, 19.8 + u * 4, -22, 0.24 + u, 0.35 + u, 0.4 + u, 0xbbc6c1);
        box(
          -1 + 0.27 * Math.cos(i),
          8.92 + u * 0.6,
          -14 + 0.27 * Math.sin(i),
          0.19,
          0.24 + Math.sin(i + t * 6) * 0.16,
          0.19,
          i % 2 ? 0xff9217 : 0xffdd53,
        );
      }
      for (let i = 0; i < 5; i++) {
        const x = 40 + i * 2 + Math.sin(t * 0.35 + i),
          z = 9 + i * 2,
          y = ground(Math.round(x), z) + 0.5;
        box(x, y + 0.72, z, 1.2, 0.87, 0.79, 0xf4ead0);
        box(x + 0.6, y + 0.83, z, 0.56, 0.52, 0.53, 0x967b5c);
        for (const s of [-1, 1])
          for (const f of [-1, 1]) box(x + 0.37 * s, y + 0.23, z + 0.23 * f, 0.17, 0.46, 0.16, 0x453426);
      }
      for (let i = 0; i < 7; i++) {
        const x = i < 4 ? -10 + i * 7 + Math.sin(t * 0.65 + i) * 3 : 19 + (i % 3) * 5;
        const z = i < 4 ? 17 + (i % 2) * 11 : -13 + Math.sin(t + i) * 0.6;
        box(x, 8.57, z, 0.69, 0.79, 0.38, i % 2 ? 0x22568c : 0xfa851c);
        box(x, 9.19, z, 0.51, 0.5, 0.5, 0xc58756);
        box(x, 9.46, z, 0.55, 0.17, 0.56, 0x35221b);
        for (const s of [-1, 1])
          box(x + s * 0.17, 7.85, z + s * Math.sin(t * 7 + i) * 0.1, 0.28, 0.7, 0.25, 0x193648);
      }
      for (let i = 0; i < 32; i++) {
        const u = (t * 0.45 + i * 0.093) % 1;
        const x = cascadeX + (i % 5) - 2;
        const top = ground(x, -17);
        if (top > 4.5)
          box(x + 0.24 * Math.sin(i), 4.5 + (top - 4.5) * (1 - u * u), -15.98, 0.1, 0.26, 0.11, 0xe1fcff);
      }
      for (let i = 0; i < 9; i++) {
        const x = Math.sin(0.16 * t + i * 0.22) * 30,
          z = Math.cos(0.16 * t + i * 0.22) * 20 - 7;
        for (const side of [-1, 1])
          box(x + 0.26 * side, 24 + i * 0.42 + 0.13 * Math.sin(t * 5 + i), z, 0.51, 0.08, 0.18, 0x453931);
        box(x, 24 + i * 0.42, z, 0.23, 0.19, 0.47, 0x281c17);
      }
      for (let i = 0; i < 43; i++) {
        const u = (i * 0.141 + 0.14 * t) % 1;
        box(
          -17 + Math.cos(i * 17) * 3 + u,
          15 - u * 6,
          -0.15 + Math.sin(i * 4) * 3 + u,
          0.12,
          0.04,
          0.16,
          i % 2 ? 0xc6a62f : 0xc9d373,
        );
      }
      boxes.count = count;
      boxes.instanceMatrix.needsUpdate = true;
      boxes.instanceColor.needsUpdate = true;
    },
  };
}
