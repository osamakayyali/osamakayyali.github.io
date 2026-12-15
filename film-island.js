import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Three original landscapes for the film journal. The high road joins the
// lake at the north edge of the village and splits at the cinema marquee.
export function buildFilmIsland({ box, solid, flush, caption, scene, halos = [] }) {
  const white = 0xfff4d9,
    ash = 0xb2b4b3,
    blue = 0x295372,
    gold = 0xffbc42,
    oak = 0x693a24,
    coal = 0x271e26,
    dark = 0x191927;
  const fire = new THREE.Color(3, 0.36, 0.025),
    lamp = new THREE.Color(2, 1.28, 0.4);
  const hash = (a, b) => Math.abs(Math.sin(a * 43.56 + b * 67.34) * 354.27) % 1;
  function flag(x, y, z, color) {
    box(x, y + 2, z, 0.22, 4, 0.22, oak);
    for (let i = 0; i < 5; i++)
      box(x + 0.4 + i * 0.68, y + 3 - i * 0.12, z + Math.sin(i) * 0.24, 0.73, 1.6, 0.33, color);
    box(x, y + 4.2, z, 0.45, 0.48, 0.45, gold);
  }
  function lantern(x, z, y = 6) {
    box(x, y + 1.6, z, 0.4, 3, 0.4, oak);
    box(x, y + 3.4, z, 0.72, 0.84, 0.72, lamp);
    box(x, y + 3.94, z, 0.95, 0.23, 0.95, coal);
  }
  solid(0, 6, -91, 5, 1, 79, 0xaa8562);
  solid(0, 5, -49, 3, 1, 8, 0xaa8562);
  solid(3, 5, -45, 7, 1, 3, 0xaa8562);
  for (let z = -52; z >= -130; z -= 2) {
    box(0, 6.5, z, 4.98, 0.05, 0.12, oak);
    for (const side of [-1, 1]) {
      box(side * 2.48, 7.25, z, 0.18, 0.22, 2, oak);
      if (z % 8 === 0) {
        solid(side * 2, 5.5, z, 1, 4, 1, oak);
        lantern(side * 2, z);
      }
    }
  }
  for (const x of [-4, 4]) {
    solid(x, 10, -132, 2, 7, 2, coal);
    box(x, 10, -130.92, 0.43, 7, 0.25, gold);
  }
  box(0, 14, -132, 13, 3, 2, coal);
  caption(0, 14, -130.95, 12, 2, 'CINEMA', '#351e27');
  for (let x = -6; x <= 6; x++) for (const y of [12.7, 15.3]) box(x, y, -130.89, 0.38, 0.4, 0.25, lamp);
  for (let x = -57; x <= 57; x++) {
    box(x, 6.52, -155, 1, 0.06, 4, hash(x, 2) > 0.6 ? 0xd5af72 : 0xbd9259);
    if (x % 9 === 0 && x !== 0 && x !== 9 && x !== -54 && x !== 63) lantern(x, -158);
  }
  for (const x of [-56, 0, 57]) {
    const first = x === 0 ? -130 : -153;
    for (let z = first; z >= -176; z--) {
      box(x, 6.54, z, 4, 0.06, 1, hash(x, z) > 0.4 ? 0xcba86e : 0xbb925d);
      if (z % 8 === 0 && z !== -152) for (const s of [-1, 1]) lantern(x + s * 3, z);
    }
  }
  for (const [x, name] of [
    [-50, 'ROHAN'],
    [8, 'MINAS TIRITH'],
    [64, 'MORDOR'],
  ]) {
    box(x, 8, -159, 0.38, 3, 0.4, oak);
    box(x, 9.3, -159, 4.5, 1.15, 0.36, oak);
    caption(x, 9.3, -158.8, 4.3, .98, name, '#432d23');
  }
  flush();

  // The White City. A central, walkable stone stair climbs seven curved walls.
  function tower(x, y, z, h, size) {
    solid(x, y + (h + 1) / 2, z, size, h, size, white);
    for (const side of [-1, 1]) {
      box(x + side * (size / 2 - 0.18), y + h / 2 + 0.4, z + size / 2, 0.32, h, 0.34, 0xdcc697);
      box(x + side * (size / 2 - 0.18), y + h + 0.65, z + size / 2, 0.45, 0.49, 0.5, gold);
    }
    box(x, y + h - 1, z, size + 0.23, 0.28, size + 0.23, blue);
    box(x, y + h, z, size + 0.62, 0.85, size + 0.62, ash);
    for (let l = 2; l < h - 1; l += 3)
      box(x, y + l, z + size / 2 + 0.03, 0.52, 1.7, 0.15, l % 2 === 0 ? blue : lamp);
    for (let k = 0; k < size; k++) box(x, y + h + 0.7 + k, z, size + 0.3 - k, 1.15, size + 0.3 - k, blue);
    box(x, y + h + size + 0.78, z, 0.4, 2, 0.4, gold);
  }
  for (const s of [-1,1]) {
    box(s*7,6.91,-167,4.5,.82,4.5,white);
    box(s*7,7.31,-167,3.6,.12,3.6,blue);
    // Indigo processional banners. Seven stars above a tree.
    const x=s*12;
    box(x,12.2,-173,4.6,10,.26,0x122737);
    for (const edge of [-1,1]) box(x+edge*2.23,12.2,-172.79,.14,10,.21,gold);
    box(x,17.2,-173,5.5,.22,.55,gold);
    for(let n=0;n<7;n++){
      const a=n*Math.PI/6;
      box(x+Math.cos(a)*1.8,14+Math.sin(a)*2.25,-172.79,.25,.31,.25,lamp);
    }
    box(x,11.72,-172.8,.35,4.41,.27,white);
    for(const side of [-1,1])for(let k=0;k<5;k++){
      box(x+side*(.32+k*.3),12+k*.28,-172.82,.44,.4,.24,white);
      box(x+side*(.32+k*.3),9.7-k*.11,-172.82,.44,.31,.24,white);
    }
  }
  for (let level = 0; level < 7; level++) {
    const radius = 31 - level * 4,
      y = 7 + level * 4;
    for (let x = -radius; x <= radius; x++) {
      const edge = -206 + Math.round(Math.sqrt(radius * radius - x * x));
      const depth = edge + 216;
      if (Math.abs(x) < 3) continue;
      solid(x, y + 1.5, edge - (depth - 1) / 2, 1, 4, depth, hash(x, y) > 0.52 ? white : 0xe6dcc8);
      box(x, y + 3.35, edge + 0.15, 1, 0.48, 1.45, ash);
      if (x % 2 === 0) box(x, y + 4, edge, 0.92, 1, 0.98, white);
      if (x % 3 === 0) box(x, y + 1.7, edge + 0.53, 0.48, 1.55, 0.12, blue);
      if (level === 0 && Math.abs(x) % 7 === 0) {
        box(x, y + 1.8, edge + 0.67, 1.52, 3.44, 0.27, blue);
        box(x, y + 2.1, edge + 0.84, 0.24, 2.25, 0.11, gold);
        box(x, y + 2.48, edge + 0.84, 1.09, 0.22, 0.11, gold);
      }
      if (x % 5 === 0) box(x, y + 1.4, edge + 0.68, 0.63, 4, 0.48, ash);
      if (Math.abs(x) > 6 && Math.abs(x) % 7 === 0 && level < 6) {
        const h = 2 + Math.floor(hash(x, y) * 4);
        box(x, y + 3.5 + h / 2, edge - 2.1, 2.75, h, 2.5, white);
        box(x, y + 4 + h, edge - 2.1, 3, 0.7, 2.9, blue);
        box(x, y + 4.8 + h, edge - 2.1, 2, 0.9, 1.95, 0x487797);
        box(x, y + 3 + h, edge - 0.79, 0.55, 1, 0.14, lamp);
      }
    }
    for (const s of [-1, 1]) {
      tower(s * (radius - 2), y - 1, -206 + Math.round(Math.sqrt(4 * radius - 4)), 7, 3);
      if (level % 2 === 0) tower(s * 4, y - 1, -206 + radius, 6, 3);
    }
  }
  for (let j = 0; j < 28; j++) {
    solid(0, 7 + j / 2, -175 - j, 5, j + 1, 1, j % 2 ? white : 0xe8ded0);
    box(0, 7.54 + j, -175 - j, 1.55, 0.08, 1, blue);
  }
  solid(0, 20.5, -209, 5, 28, 13, white);
  for (const s of [-1, 1]) {
    tower(s * 8, 34, -209, 10, 3);
    tower(s * 17, 26, -207, 8, 3);
    flag(s * 6, 36, -203, blue);
  }
  tower(0, 34, -211, 16, 5);
  flag(0, 56, -211, blue);
  for (let x = -28; x <= 28; x += 4) {
    const h = Math.floor(25 + 24 * hash(x, -220));
    solid(x, (h + 7) / 2, -221, 4, h - 6, 7, 0x777c8a);
    for (let k = 0; k < 6; k++) {
      const shade = hash(x, k) > 0.5 ? 0x9195a3 : 0x656978;
      box(x, h - 2 - k * 3, -217 + k, 4.1, 4, 2 + k, k === 0 ? 0xe8e3de : shade);
    }
    for (let j = 0; j < 4; j++) box(x, h + j, -221, 6 - j, 1, 7 - j, 0xf4f5ee);
  }
  flush();

  // Rohan. Timber halls on a terraced mound with a palisade and grain fields.
  function hall(x, y, z, size, length) {
    const front = z + length / 2;
    solid(x, y + 3, z, size * 2 - 1, 5, length, 0xbf8242);
    for (let k = 0; k < size + 1; k++) {
      box(
        x,
        y + 5.4 + k,
        z,
        2 * (size - k) + 1,
        1.1,
        length + 2,
        k === 0 ? oak : k % 2 ? 0xf3b440 : 0xd38a29,
      );
      for (const s of [-1, 1]) box(x + s * (size - k), y + 5.4 + k, front + 1, 0.85, 1.2, 0.6, oak);
    }
    for (let k = 0; k < size; k++) {
      box(x, y + 5.5 + k, front + 1.05, 0.36, 1, 0.2, oak);
      for (const side of [-1, 1])
        for (let j = 0; j < length; j += 2) {
          box(
            x + side * (size - k + 0.53),
            y + 5.56 + k,
            z + j - length / 2,
            0.15,
            0.82,
            1.04,
            hash(j, k) > 0.5 ? 0xe4ab40 : 0xb97525,
          );
        }
    }
    for (let j = -size + 1; j < size; j += 2) {
      box(x + j, y + 3, front, 0.58, 5.7, 0.7, oak);
      box(x + j + 0.83, y + 3.5, front, 0.86, 1.47, 0.13, lamp);
    }
    box(x, y + 2.6, front + 0.5, 3, 4.45, 0.3, 0x442521);
    for (const s of [-1, 1]) {
      box(x + 2.36 * s, y + 3.32, front + 0.6, 1, 4, 0.24, 0x257151);
      box(x + 2.36 * s, y + 4.25, front + 0.75, 0.48, 0.58, 0.13, gold);
      for (let i = 0; i < 4; i++) box(x + s * i, y + size + 5 + i * 0.6, front + 1, 0.96, 0.95, 0.88, gold);
    }
    box(x, y + size + 6.2, z, 0.82, 0.63, length + 4, oak);
  }
  for (let j = 0; j < 6; j++) {
    solid(-56, 7 + j, -190, 35 - j * 2, 1, 31 - j * 2, j % 2 ? 0x839648 : 0x9aa751);
    box(-56, 7.54 + j, -175 - j, 5, 0.12, 1, 0xdba24c);
    box(-56, 7.05 + j, -174.46 - j, 5, 1, 0.14, oak);
    for (const side of [-1, 1]) {
      box(-56 + side * 2.8, 8 + j, -175 - j, 0.46, 2, 0.48, oak);
      box(-56 + side * 2.8, 9 + j, -175 - j, 0.58, 0.34, 0.58, gold);
      for (let i = 4; i < 13; i++)
        box(
          -56 + side * i,
          7.64 + j,
          -175 - j,
          0.53,
          0.35 + hash(i, j),
          0.59,
          hash(i, j) > 0.5 ? 0xbdba57 : 0x65793b,
        );
    }
  }
  for (const x of [-61, -51]) {
    for (const s of [-1, 1]) box(x + s * 1.16, 10.44, -171.4, 0.26, 6, 0.29, 0xc2843a);
    box(x, 11, -171.35, 2.1, 4.9, 0.19, 0x14664b);
    const crest = ['..#.#..', '..####.', '.#####.', '#####..', '##.##..', '..####.', '.#####.'];
    crest.forEach((row, i) =>
      [...row].forEach((c, j) => {
        if (c === '#') box(x + (j - 3) * 0.26, 11.7 - i * 0.28, -171.18, 0.27, 0.3, 0.2, white);
      }),
    );
  }
  hall(-56, 12, -191, 8, 13);
  for (const x of [-76, -36]) {
    hall(x, 6, -181, 4, 9);
    hall(x, 6, -196, 5, 9);
  }
  for (let x = -73; x <= -39; x++) {
    if (Math.abs(x + 56) > 3) solid(x, 8, -173, 1, 3, 1, x % 2 ? oak : 0x96592b);
  }
  for (const x of [-61, -51]) {
    solid(x, 10, -173, 3, 7, 3, oak);
    for (let i = 0; i < 3; i++) box(x, 14 + i, -173, 5 - i * 2, 1, 5 - i * 2, 0xe5ab47);
    flag(x, 16, -173, 0x2d925e);
  }
  for (let i = 0; i < 600; i++) {
    const x = -56 + (i % 2 ? 1 : -1) * (5 + hash(i, 3) * 20),
      z = -159 - hash(i, 9) * 12;
    const h = hash(i, 6) + 0.45;
    box(x, 6.5 + h / 2, z, 0.2, h, 0.2, 0xb49931);
    box(x, 6.55 + h, z, 0.34, 0.56, 0.34, i % 3 ? 0xe2b44a : 0xf4d781);
  }
  // Horses at pasture.
  for (const [x, z, c] of [
    [-64, -164, 0x8b4427],
    [-67, -161, 0xf6dfb3],
    [-45, -165, 0x572e22],
  ]) {
    box(x, 8.21, z, 2.65, 1.25, 1, c);
    for (const s of [-1, 1])
      for (const k of [-1, 1]) {
        box(x + s, 7.19, z + k * 0.34, 0.34, 1.45, 0.32, c);
        box(x + s, 6.69, z + k * 0.34, 0.36, 0.36, 0.34, coal);
      }
    if(x!==-67){
      box(x,8.88,z,1.18,.17,1.22,0x1e5838);
      box(x,9.45,z,.71,1,.83,0x24754e);
      box(x,9.16,z,.75,.15,.88,gold);
      box(x,10.2,z,.65,.61,.68,0xc88857);
      box(x,10.54,z,.77,.32,.74,gold);
      box(x-.1,10.8,z,.56,.22,.18,0xe3e0b2);
      for(const side of [-1,1]){
        box(x,8.66,z+side*.59,.41,.91,.33,0x493224);
        box(x+.35,9.56,z+side*.41,.97,.29,.26,0x277453);
      }
    }
    box(x + 1, 9, z, 0.8, 1.38, 0.8, c);
    box(x + 1.46, 9.68, z, 1.41, 0.81, 0.76, c);
    box(x + 1.41, 9.8, z + 0.39, 0.13, 0.14, 0.08, coal);
    box(x + 0.64, 9.44, z, 0.29, 1.38, 0.82, coal);
    box(x - 1.45, 7.93, z, 0.32, 1.42, 0.41, coal);
  }
  flush();

  // Mordor. A broken basalt cone, lava channels and a gate of black spires.
  for (let x = -22; x <= 22; x++)
    for (let z = -22; z <= 22; z++) {
      const r = Math.hypot(x, z),
        a = Math.atan2(x, z);
      const rim = r + Math.sin(a * 7) * 1.48 + hash(x, z) * 1.3;
      if (rim > 22) continue;
      const h = Math.max(1, Math.round(2.6 * (22 - Math.max(5, rim))));
      const hot = r < 5 || Math.abs(Math.sin(5 * a + r * 0.12)) < 0.14;
      solid(x + 57, 6.5 + h / 2, z - 204, 1, h, 1, hot ? 0xb03817 : hash(x, z) > 0.5 ? 0x403038 : 0x302834);
      if (hot) box(x + 57, 6.56 + h, z - 204, 1, 0.13, 1, fire);
    }
  for (let x = 33; x <= 81; x++) {
    if (Math.abs(x - 57) < 4) continue;
    const h = 6 + Math.floor(hash(x, 3) * 4);
    solid(x, 6.5 + h / 2, -179, 1, h, 3, x % 2 ? coal : 0x372c32);
    if (x % 3 === 0) box(x, 10, -177.4, 0.44, 4, 0.35, fire);
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const x = 57 + s * (6 + j * 8),
        h = 22 - j * 5;
      solid(x, 6.5 + h / 2, -176, 5, h, 5, dark);
      for (const side of [-1, 1]) box(x + side * 2, 7 + h / 2, -173.46, 0.53, h, 0.63, 0x46333a);
      for (let k = 0; k < 4; k++) {
        box(x, 7.4 + k * 4, -176, 6.2 - k * 0.23, 0.7, 5.82, 0x533b3d);
        for (const side of [-1, 1]) {
          box(x + side * 2, 7 + h + k * 1.5, -176, 0.8, 1.4, 3 - k * 0.58, 0x3a2329);
        }
      }
      for (let k = 0; k < 4; k++) box(x, 7 + h + k, -176, 6 - k, 1, 6 - k, coal);
      for (const side of [-1, 1]) {
        box(x + side * 1.7, h + 10, -176, 1, 8, 1, dark);
        box(x + side, 7 + h / 2, -173.41, 0.36, h - 3, 0.3, fire);
      }
      box(x, h + 11, -176, 1.8, 2, 1.8, fire);
    }
    for (let i = 0; i < 28; i++) {
      const x = 57 + s * (5.5 + 0.8 * Math.sin(i * 0.5));
      box(x, 6.54, -180 + i, 5, 0.1, 1.1, coal);
      box(x, 6.64, -180 + i, 2 + hash(i, s), 0.14, 1.1, fire);
      for (let k = 0; k < 12; k++)
        box(57 + s * (9 + k * 1.7), 6.6, -180 + i, 1.74, 0.24, 1, hash(i, k) > 0.5 ? coal : 0x42343c);
    }
  }
  for(const side of [-1,1]){
    box(57+side*9.2,7.09,-167,6,1.1,5,coal);
    for(let k=0;k<9;k++){
      const x=57+side*(8.2+k*1.92);
      const z=-151-hash(k,7)*10;
      const h=1+hash(k,5)*2.7;
      box(x,6.54+h/2,z,.79,h,.84,dark);
      box(x,6.62+h,z,.84,.22,.86,fire);
    }
  }
  box(57, 18, -176, 9, 2, 3, coal);
  caption(57, 18, -174.45, 7, 1.28, 'MORDOR', '#251818', '#ff9442');
  flush();
  const embers = new THREE.InstancedMesh(
    new THREE.BoxGeometry(),
    new THREE.MeshBasicMaterial({ color: fire }),
    110,
  );
  embers.frustumCulled = false;
  scene.add(embers);
  const matrix = new THREE.Matrix4();
  return (t, camera) => {
    embers.visible = Math.hypot(camera.x - 57, camera.z + 204) < scene.fog.far;
    halos.forEach((halo,i)=>{
      halo.visible=embers.visible;
      halo.material.opacity=.46+.1*Math.sin(2.42*t+i)+.09*Math.sin(5.21*t);
    });
    if (!embers.visible) return;
    for (let i = 0; i < embers.count; i++) {
      const age = (i * 0.131 + t * 0.22) % 1,
        scale = 0.56 * (1 - age) + 0.08;
      embers.setMatrixAt(
        i,
        matrix
          .makeScale(scale, scale * 1.6, scale)
          .setPosition(
            57 + Math.sin(i * 17) * (4 + age * 6) + age * 6,
            50 + age * 17,
            -204 + Math.cos(i * 17) * (5 + age * 5),
          ),
      );
    }
    embers.instanceMatrix.needsUpdate = true;
  };
}

export function lightFilmSet(scene) {
  // Original lantern bearers face one another across the east causeway.
  const sculptures = new THREE.Group();
  scene.add(sculptures);
  new GLTFLoader().load('assets/wardens.glb', ({scene: cast}) => {
    const finish = new THREE.MeshBasicMaterial({vertexColors:true});
    function place(name,x,y,z,scale,yaw) {
      const sculpture = cast.getObjectByName(name).clone();
      sculpture.material = finish;
      sculpture.position.set(x,y,z);
      sculpture.scale.setScalar(scale);
      sculpture.rotation.y = yaw;
      sculptures.add(sculpture);
    }
    for (const side of [-1,1]) {
      place('Owl',57+side*9.2,7.5,-167,1.55,-side*.35);
      place('Orchard',side*7,7.35,-167,1.06,side*1.3);
    }
  });
  // Firelight fades at the edge of each sprite and is occluded by solid masonry.
  const aura = document.createElement('canvas');
  aura.width = aura.height = 128;
  const ctx = aura.getContext('2d');
  const glow = ctx.createRadialGradient(64,64,0,64,64,64);
  glow.addColorStop(0,'#ffcd78');
  glow.addColorStop(.23,'#ff61209e');
  glow.addColorStop(1,'#ff3b0000');
  ctx.fillStyle=glow;
  ctx.fillRect(0,0,128,128);
  const lightMap = new THREE.CanvasTexture(aura);
  const halos = [[57,25,-174,14],[57,51,-201,33],[48.7,13.3,-164,8],[65.3,13.3,-164,8]].map(([x,y,z,width])=>{
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map:lightMap,depthWrite:false,blending:THREE.AdditiveBlending,transparent:true
    }));
    sprite.scale.set(width,width,1);
    sprite.position.set(x,y,z);
    scene.add(sprite);
    return sprite;
  });
  return halos;
}
