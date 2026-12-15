// The character you walk around the world with: movement rules (createBody) and the blocky figure (createAvatar).
// Blocks are unit cubes centred on whole numbers, so block (x, y, z) fills x-0.5..x+0.5 on each axis.
import * as THREE from 'three';

const HALF = 0.3,
  TALL = 1.8,
  GRAVITY = 26,
  JUMP = 8.6,
  MAX_FALL = 30,
  STEP_DT = 0.02;
const EPS = 1e-4;

// `world.get(x, y, z)` is truthy for a solid block; swimming is opt-in for worlds with open water
export function createBody(world, start) {
  const p = new THREE.Vector3(start.x, start.y, start.z),
    v = new THREE.Vector3();
  const body = { p, v, onGround: false, stepped: 0 };

  const height = () => (body.riding ? 2.86 : body.crouching ? 0.96 : TALL);
  const overlaps = (size = height()) => {
    for (let x = Math.round(p.x - HALF + EPS); x <= Math.round(p.x + HALF - EPS); x++)
      for (let y = Math.round(p.y + EPS); y <= Math.round(p.y + size - EPS); y++)
        for (let z = Math.round(p.z - HALF + EPS); z <= Math.round(p.z + HALF - EPS); z++)
          if (world.get(x, y, z)) return true;
    return false;
  };
  // top of the highest block under the player's centre, or -Infinity over open water
  const surfaceBelow = () => {
    const x = Math.round(p.x),
      z = Math.round(p.z);
    for (let y = Math.round(p.y + 0.5); y >= world.sea - 8; y--) if (world.get(x, y, z)) return y + 0.5;
    return -Infinity;
  };

  function moveAcross(axis, dist) {
    const before = p[axis];
    p[axis] += dist;
    if (overlaps()) {
      // the terrain is terraced in single blocks, so walk up one-block ledges without a jump
      p.y += 1;
      if ((body.onGround || body.swimming) && !overlaps()) body.stepped += 1;
      else {
        // slide up flush against the block face rather than stopping a step short of it
        p.y -= 1;
        p[axis] =
          dist > 0
            ? Math.round(p[axis] + HALF) - 0.5 - HALF - EPS
            : Math.round(p[axis] - HALF) + 0.5 + HALF + EPS;
        if (overlaps()) p[axis] = before;
        v[axis] = 0;
      }
    }
    if (!world.swim && surfaceBelow() < world.sea) p[axis] = before; // the sea is the edge of the world
  }

  function moveUp(dist) {
    p.y += dist;
    body.onGround = false;
    if (!overlaps()) return;
    if (dist < 0) {
      p.y = Math.round(p.y) + 0.5;
      body.onGround = true;
    } else p.y = Math.round(p.y + height()) - 0.5 - height();
    v.y = 0;
  }

  // standing on something: any block just under the player's footprint
  const supported = () => {
    const y = Math.round(p.y - 0.5 - EPS);
    if (Math.abs(p.y - (y + 0.5)) > 0.01) return false;
    for (const dx of [-HALF + EPS, HALF - EPS])
      for (const dz of [-HALF + EPS, HALF - EPS])
        if (world.get(Math.round(p.x + dx), y, Math.round(p.z + dz))) return true;
    return false;
  };
  body.onGround = supported();
  body.canRide = () => !overlaps(2.86);
  body.crouch = (pressed) => {
    body.crouching = !body.riding && (pressed || overlaps(TALL));
  };

  // wish is the walking velocity in blocks per second on x and z; jump starts a jump if standing
  body.step = (dt, wish, jump, descend = body.crouching) => {
    const gain = 1 - Math.exp(-dt * 14);
    const scale = body.swimming ? 0.57 : 1;
    v.x += (wish.x * scale - v.x) * gain;
    v.z += (wish.z * scale - v.z) * gain;
    if (jump && body.onGround) v.y = body.riding ? 11.8 : JUMP;
    // small sub-steps so a fast fall can never pass through a one-block floor
    for (let left = Math.min(dt, 0.1); left > 1e-9; left -= STEP_DT) {
      const h = Math.min(STEP_DT, left);
      if (body.flying && !body.riding) {
        v.y = jump ? 8 : descend ? -8 : 0;
        moveAcross('x', v.x * h);
        moveAcross('z', v.z * h);
        if (v.y) moveUp(v.y * h);
        p.y = Math.max(world.sea + 0.5, Math.min(76, p.y));
        body.swimming = false;
        body.onGround = false;
        continue;
      }
      body.swimming = !!world.swim && p.y < world.sea + 0.24;
      if (body.swimming) v.y += ((world.sea - 0.38 - p.y) * 46 - v.y * 11 + (jump ? 29 : 0)) * h;
      else v.y = Math.max(v.y - GRAVITY * h, -MAX_FALL);
      moveAcross('x', v.x * h);
      moveAcross('z', v.z * h);
      moveUp(v.y * h);
    }
  };
  body.teleport = (x, y, z) => {
    p.set(x, y, z);
    v.set(0, 0, 0);
    body.onGround = supported();
    body.swimming = false;
  };
  return body;
}

// a blocky figure in the world's own textures; faces +z, with legs and arms that swing from hip and shoulder
export function createAvatar(M) {
  const g = new THREE.Group();
  const box = (w, h, d, mat, parent, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    parent.add(m);
    return m;
  };
  const limb = (w, h, d, mat, x, y) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    box(w, h, d, mat, pivot, 0, -h / 2, 0);
    g.add(pivot);
    return pivot;
  };
  const legs = [limb(0.28, 0.8, 0.3, M.jeans, -0.15, 0.8), limb(0.28, 0.8, 0.3, M.jeans, 0.15, 0.8)];
  box(0.6, 0.7, 0.34, M.hoodie, g, 0, 1.15, 0);
  const arms = [limb(0.25, 0.56, 0.25, M.hoodie, -0.41, 1.48), limb(0.25, 0.56, 0.25, M.hoodie, 0.41, 1.48)];
  box(0.46, 0.44, 0.46, M.skin, g, 0, 1.72, 0);
  box(0.5, 0.12, 0.5, M.hair, g, 0, 1.97, 0);
  box(0.5, 0.3, 0.08, M.hair, g, 0, 1.83, -0.23);
  box(0.08, 0.08, 0.02, M.black, g, -0.1, 1.75, 0.235);
  box(0.08, 0.08, 0.02, M.black, g, 0.1, 1.75, 0.235);

  box(0.54, 0.23, 0.18, M.hoodie, g, 0, 1.39, -0.22);
  box(0.38, 0.11, 0.04, M.orange, g, 0, 1.33, -0.32);
  for (const arm of arms) box(0.24, 0.17, 0.24, M.skin, arm, 0, -0.63, 0);
  for (const leg of legs) {
    box(0.29, 0.16, 0.41, M.black, leg, 0, -0.71, 0.05);
    box(0.3, 0.045, 0.42, M.white, leg, 0, -0.76, 0.05);
    box(0.3, 0.04, 0.18, M.orange, leg, 0, -0.68, 0.07);
  }
  let phase = 0,
    swing = 0;
  g.userData.animate = (dt, speed, riding) => {
    swing += ((speed > 0.1 ? Math.min(1, speed / 6) : 0) - swing) * Math.min(1, dt * 10);
    phase += dt * (4 + speed * 1.2);
    const a = Math.sin(phase) * 0.8 * swing;
    legs[0].rotation.x = riding ? -0.65 : a;
    legs[1].rotation.x = riding ? -0.65 : -a;
    legs[0].rotation.z = riding ? -0.62 : 0;
    legs[1].rotation.z = riding ? 0.62 : 0;
    arms[0].rotation.x = -a;
    arms[1].rotation.x = a;
  };
  return g;
}
