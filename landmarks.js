import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { keepers } from './keepers.js';
import { exhibits } from './exhibits.js';
import { crossroads } from './crossroads.js';
import { inValley } from './trails.js';
import { column } from './terrain.js';
import { buildFilmIsland, lightFilmSet } from './film-island.js';

// Render repeated architectural details in batches. Only the masonry, floors
// and stairs occupy the collision grid. Trim and lettering can sit off-grid.
export function landmarks(scene, textures, content, pixels) {
  const columns = new Map();
  const cube = new THREE.BoxGeometry();
  const tint = [];
  const normal = cube.attributes.normal;
  for (let i = 0; i < normal.count; i++) {
    const light = normal.getY(i) > 0 ? 1.18 : normal.getX(i) > 0 ? 1.03 : normal.getZ(i) > 0 ? 0.83 : 0.5;
    tint.push(light, light * 0.93, light * 0.86);
  }
  cube.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3));
  const map = textures.white.clone();
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const material = new THREE.MeshBasicMaterial({ map, vertexColors: true });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <uv_vertex>',
      `
    #include <uv_vertex>
    vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vMapUv*=max(vec2(1.), abs(normal.y)>.5?size.xz:abs(normal.x)>.5?size.zy:size.xy);
   `,
    );
  };
  const groups = [];
  let batch = [];
  const box = (...args) => batch.push(args);
  function solid(x, y, z, w, h, d, c) {
    box(x, y, z, w, h, d, c);
    for (let i = Math.round(x - (w - 1) / 2); i <= x + (w - 1) / 2; i++)
      for (let k = Math.round(z - (d - 1) / 2); k <= z + (d - 1) / 2; k++) {
        const key = i + ',' + k;
        if (!columns.has(key)) columns.set(key, []);
        columns.get(key).push([y - (h - 1) / 2, y + (h - 1) / 2]);
      }
  }
  function flush() {
    const mesh = new THREE.InstancedMesh(cube, material, batch.length);
    const matrix = new THREE.Matrix4(),
      color = new THREE.Color();
    batch.forEach(([x, y, z, w, h, d, c, yaw = 0], i) => {
      mesh.setMatrixAt(
        i,
        matrix
          .makeRotationY(yaw)
          .scale(new THREE.Vector3(w, h, d))
          .setPosition(x, y, z),
      );
      mesh.setColorAt(i, color.set(c));
    });
    mesh.computeBoundingSphere();
    groups.push(mesh);
    scene.add(mesh);
    batch = [];
  }
  const caption = (x, y, z, width, height, text, bg = '#102934', fg = '#fff3cc') => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = Math.ceil((768 * height) / width);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold ' + canvas.height * 0.72 + 'px Silkscreen, monospace';
    ctx.fillText(text, 384, canvas.height * 0.49, 735);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map }));
    sign.position.set(x, y, z);
    scene.add(sign);
    return sign;
  };
  const ink = 0x102836,
    brass = 0xe8b452,
    cream = 0xffedc1,
    limestone = 0xdec69c;
  // The old pitch next to ToGO. Trim stays on the existing block faces so the
  // play space, collision grid and baked lighting all use the same footprint.
  for (const end of [-46, -32]) {
    const inward = end === -46 ? 1 : -1;
    const face = end + 0.53 * inward;
    box(face, 10.87, 34, 0.06, 2.73, 2.52, 0x334843);
    for (let i = -3; i <= 3; i++) {
      box(face + 0.05 * inward, 10.9, 34 + 0.36 * i, 0.044, 2.76, 0.04, cream);
      box(face + 0.05 * inward, 10.9 + 0.37 * i, 34, 0.044, 0.04, 2.58, cream);
    }
    for (const s of [-1, 1]) {
      box(face + 0.11 * inward, 11, 34 + 1.4 * s, 0.2, 3, 0.2, 0xfffaf3);
      box(end + 1.9 * inward, 9.518, 34 + 2.7 * s, 3, 0.03, 0.18, cream);
    }
    box(face + 0.11 * inward, 12.42, 34, 0.2, 0.18, 3, 0xfffaf3);
    box(end + 3.3 * inward, 9.518, 34, 0.2, 0.03, 5.5, cream);
  }
  for (let i = 0; i < 20; i++) {
    const a = (i * Math.PI) / 10;
    box(-39 + Math.sin(a) * 1.76, 9.52, 34 + Math.cos(a) * 1.76, 0.6, 0.03, 0.18, cream, a);
  }
  // The limestone school tower doubles as a clock visible from the pitch.
  for (const y of [10, 15, 21.4, 22.65]) {
    box(-56, y, 40, y === 22.65 ? 7.1 : 5.5, 0.32, y === 22.65 ? 7.1 : 5.5, 0xb17445);
  }
  for (const side of [-1, 1]) {
    for (const z of [38, 42]) box(-56 + 2.46 * side, 15.5, z, 0.38, 11.8, 0.47, limestone);
    for (const z of [38.95, 40, 41.05]) {
      box(-56 + 2.53 * side, 12.5, z, 0.12, 2.85, 0.62, ink);
      box(-56 + 2.57 * side, 13.61, z, 0.14, 0.4, 0.44, 0xffb043);
    }
  }
  for (let row = -4; row <= 4; row++) {
    const w = [9, 9, 9, 7, 5][Math.abs(row)] * 0.46;
    box(-53.43, 18.24 + row * 0.46, 40, 0.2, 0.46, w, ink);
    if (w > 2.4) box(-53.31, 18.24 + row * 0.46, 40, 0.1, 0.46, w - 0.92, cream);
  }
  box(-53.2, 18.86, 40, 0.19, 1.4, 0.2, ink);
  box(-53.2, 18.24, 39.5, 0.19, 0.2, 1.14, ink);
  box(-53.07, 18.24, 40, 0.19, 0.38, 0.38, brass);
  for (let step = 0; step < 5; step++)
    box(-56, 23.03 + step * 0.46, 40, 6.5 - step * 1.24, 0.5, 6.5 - step * 1.24, 0x285d59);
  box(-56, 25.79, 40, 0.45, 1.45, 0.45, brass);
  // Green and gold club colours, with a stripe below the lettering.
  box(-50.4, 14.04, 33.5, 0.31, 1.5, 5.7, ink);
  caption(-50.23, 14.04, 33.5, 5.58, 1.36, 'AMMAN FC', '#175445').rotation.y = Math.PI / 2;
  box(-50.22, 13.28, 33.5, 0.28, 0.12, 5.7, brass);
  for (const z of [36.15, 37.1, 38.06]) {
    box(-50.1, 10.09, z, 1, 1.16, 1, 0x64472e);
    box(-50.1, 11.46, z, 1.31, z === 37.1 ? 2.78 : 2.07, 1.35, 0x437327);
  }
  // The kiosk faces the path along the touchline. Its existing blocks provide collision.
  box(-46.43, 11, 31, 0.17, 2.94, 1.23, 0xb02d23);
  box(-46.32, 11.08, 30.89, 0.1, 1.52, 0.86, ink);
  caption(-46.32, 12.13, 31, 1.15, 0.47, 'ToGO', '#f9dda5', '#971a13').rotation.y = Math.PI / 2;
  caption(-47.5, 12.14, 30.48, 1.94, 0.52, 'ToGO', '#f9dda5', '#971a13').rotation.y = Math.PI;
  for (let row = 0; row < 3; row++) {
    const y = 10.58 + row * 0.48;
    box(-46.24, y - 0.21, 30.89, 0.13, 0.04, 0.82, cream);
    for (let i = 0; i < 3; i++) {
      const z = 30.63 + i * 0.26;
      box(-46.23, y, z, 0.12, 0.29, 0.17, [0x5adeea, 0xffb033, 0xe8582b][(row + i) % 3]);
      box(-46.23, y + 0.16, z, 0.1, 0.06, 0.09, cream);
    }
    box(-46.29, y, 31.48, 0.14, 0.14, 0.13, row === 2 ? 0x74f49a : brass);
  }
  box(-46.3, 9.94, 30.99, 0.14, 0.29, 0.82, ink);
  box(-46.21, 9.79, 30.99, 0.29, 0.06, 0.89, brass);
  // The five AQ axes rise from the roof of the old bank.
  const office = -37;
  for (const x of [-40, -38, -36, -34]) {
    box(x, 12.1, 23.79, 0.56, 5.35, 0.65, limestone);
    for (const y of [9.81, 14.68]) box(x, y, 23.79, 0.86, 0.42, 0.95, cream);
  }
  box(office, 15.44, 23.5, 8, 1.21, 1.8, ink);
  caption(office, 15.43, 24.43, 7.75, 1, 'AGENT QUOTIENT', '#102538', '#95ffca');
  for (let i = 0; i < 4; i++) box(office, 16.25 + 0.42 * i, 23.5, 8.35 - i * 1.76, 0.46, 1.97, cream);
  for (const x of [-39, -37, -35]) box(x, 12.2, 23.55, 1.85, 4.19, 0.19, 0x275269);
  // A five-channel display and the initials in relief.
  for(const x of [-40.5,-33.5]) {
    box(x,19,22.5,.38,6.6,.4,brass);
    box(x,22.75,22.5,.53,.65,.57,cream);
  }
  box(office, 20, 22.4, 8.1, 4.58, 1, ink);
  for(let j=0;j<5;j++) {
    const height=[9,6,4,7,6][j];
    for(let k=0;k<10;k++)
      box(-36.3+j*.64,18.48+k*.34,23.04,.47,.27,.22,k>=height?0x264458:k===height-1?cream:0x50e7ab);
  }
  ['###.###','#.#.#.#','###.#.#','#.#.###','#.#...##'].forEach((row,i)=>{
    [...row].forEach((cell,j)=>{
      if(cell==='#') box(-40.43+j*.455,21.05-i*.51,23.06,.46,.52,.48,j<3?cream:0x9ef9dd);
    });
  });
  // An input console under the measuring rig. The moving inspector lives in keepers.js.
  const mint = 0x58d9ae;
  solid(-37, 10.15, 25.8, 5, 1.35, 2, ink);
  box(-37,10.86,25.8,5.24,.16,2.13,mint);
  for(let i=0;i<5;i++){
    box(-38.6+i*.8,10.2,26.83,.59,.61,.1,i<3?mint:0x356784);
  }
  for(const side of [-1,1]){
    box(-37+side*3.3,11.33,24.88,.78,3.65,1,ink);
    for(let j=0;j<4;j++)box(-37+side*3.3,10+j*.68,25.4,.55,.3,.15,j===3?brass:mint);
  }
  // Georgian terraces, paired sash windows, cornices, parapets and chimney pots.
  for (let x = -41; x <= -11; x += 2) {
    const z = -30 - Math.round(9 * Math.sqrt(1 - ((x + 26) / 16) ** 2));
    solid(x, 14, z - 1, 2, 11, 3, limestone);
    for (const y of [10.5, 13.5, 16.5]) {
      box(x, y, z + 0.57, 1.22, 2, 0.18, (x + y) % 4 < 0 ? 0x284454 : 0x406070);
      box(x, y, z + 0.69, 0.09, 2, 0.1, cream);
      box(x, y + 0.1, z + 0.69, 1.21, 0.09, 0.1, cream);
      box(x, y - 1, z + 0.68, 1.5, 0.22, 0.36, cream);
    }
    box(x - 0.9, 14, z + 0.66, 0.36, 10, 0.4, cream);
    box(x, 18.65, z + 0.2, 2.05, 0.45, 3.8, cream);
    box(x, 19.2, z, 2, 0.6, 3.5, 0x8f8068);
    for (let k = 0; k < 3; k++) box(x, 19.8 + k * 0.62, z - 1, 2, 0.67, 4 - k, 0x414557);
    if ((x + 41) % 4 === 0) {
      box(x, 21.25, z - 1, 1, 2, 1, limestone);
      for (const side of [-1, 1]) box(x + 0.3 * side, 22.6, z - 1, 0.35, 0.72, 0.43, 0xae6542);
    }
  }
  // Bath Library overlooks the Parade with glazed strips and projecting fins.
  for (let floor = 0; floor < 4; floor++) {
    const y = 19 + floor * 2.1;
    box(-12, y, -46, 14, 2.1, 9, 0x295365);
    box(-12, y + 0.87, -46, 14.6, 0.43, 9.5, limestone);
    for (let i = -18; i <= -6; i += 2) box(i, y, -41.43, 0.22, 2, 0.23, cream);
  }
  caption(-12, 26, -41.1, 12, 1.4, 'BATH  /  LIBRARY');
  caption(-26, 18.55, -36.8, 13, 1.45, 'UNIVERSITY OF BATH');
  // Five illuminated bays framing the hall, with a clear passage to build night.
  const bays = [0xff893e, 0x9886ff, 0x33ddc0, 0xffc553, 0x70d692];
  for (let i = 0; i <= 5; i++) {
    const x = 16 + i * 4;
    box(x, 12, -4.85, 0.56, 9, 0.82, ink);
    box(x, 16.5, -4.85, 0.88, 0.4, 1.2, brass);
    if (i === 5) continue;
    box(x + 2, 13.2, -4.52, 3.88, 5.52, 0.48, ink);
    box(x + 2, 15.74, -4.22, 3.72, 0.22, 0.16, bays[i]);
    box(x + 2, 11.32, -4.22, 3.72, 0.15, 0.16, bays[i]);
    caption(
      x + 2,
      12.03,
      -4.22,
      3.45,
      0.56,
      ['ACCELERATOR', 'PLACEMENTS', 'AI LAB', 'MENTORING', 'NETWORK'][i],
    );
  }
  box(26, 16.9, -5, 22, 0.48, 1.86, cream);
  box(26, 19.44, -5.68, 9, 5, 0.86, ink);
  caption(26, 16.95, -3.98, 11, 1.05, 'BATH ENTREPRENEURS');
  for (const x of [16, 36]) {
    box(x, 18, -8, 3, 4, 5, ink);
    for (let j = 0; j < 3; j++) box(x, 20 + j * 0.58, -8, 4 - j, 0.65, 5 - j, 0x38877e);
    box(x, 22.6, -8, 0.17, 3, 0.17, brass);
    box(x + 1.19, 23.45, -8, 2.37, 1.02, 0.19, 0x29b698);
    for (let j = 0; j < 3; j++) box(x + j * 0.76 - 0.76, 18.5, -5.4, 0.4, 2, 0.3, brass);
  }
  // Innov8's open-air build night. Face the two open machines towards the path.
  for(const x of [26,31]){
    solid(x,7.59,-.7,4,.6,3.1,0x825334);
    for(const side of [-1,1]) box(x+1.35*side,8.58,-.8,.32,1.6,.85,0x6e3726);
    box(x,9.38,-.8,4.15,.26,1.69,0xce8443);
    box(x,9.57,-.8,2.26,.13,1.33,0x253144);
    box(x,10.28,-1.35,2.25,1.49,.15,ink);
    box(x,10.28,-1.23,1.98,1.22,.1,0x101d37);
    for(let j=0;j<4;j++){
      const w=[.95,.62,1.3,.73][j];
      box(x-.81+w/2+(j%2)*.18,10.64-.25*j,-1.14,w,.115,.09,[mint,cream,0x61c7ff,brass][j]);
      for(let k=0;k<8;k++) box(x-.84+.24*k,9.66,-1.05+.21*j,.17,.06,.15,0xb6c1c3);
    }
    box(x+1.53,9.81,-.65,.41,.65,.41,x===26?mint:brass);
    box(x+1.53,10.15,-.65,.46,.11,.46,cream);
  }
  // Two optical terminals. Keys, display and a copper coil sit on each end of the link.
  for(const x of [-20,-15]){
    box(x,11.03,-31,2.3,5.1,2,ink);
    box(x,12.3,-29.95,1.91,1.46,.13,mint);
    for(let k=0;k<4;k++)for(let j=0;j<3;j++)
      box(x-.65+k*.42,11.05-j*.46,-29.93,.31,.31,.23,k===3?brass:cream);
    for(let i=0;i<4;i++)box(x,13.58+i*.29,-31,1.8-.21*i,.18,1.8-.21*i,brass);
    box(x,14,-31,.62,1.3,.62,0xffef83);
    box(x,9.06,-31,2.65,.95,2.42,0x23665b);
  }
  caption(-20,12.3,-29.85,1.71,.69,'SEND','#18373e','#9cffe1');
  caption(-15,12.3,-29.85,1.71,.69,'READ','#18373e','#9cffe1');
  // Covered north stand. Open sight lines from the pitch and the south terrace.
  for (const x of [-18, -12, 16, 22]) {
    box(x, 13.3, 3, 0.52, 9, 0.52, ink);
    for (let i = 0; i < 7; i++) box(x, 16.6 - i * 0.38, 3 + i * 0.72, 0.42, 0.48, 1, cream);
    box(x, 16.88, 5.2, 0.43, 0.28, 6.8, ink);
  }
  for (const x of [-13, 17]) {
    box(x, 17.14, 5, 11, 0.42, 6.5, 0x375565);
    box(x, 17, 8.3, 11, 0.52, 0.34, 0xf59834);
  }
  for (let x = -17; x <= 21; x++)
    if (x % 6 !== 0)
      for (let j = 0; j < 4; j++)
        for (const side of [-1, 1]) {
          if (side === -1 && x >= -12 && x <= -10) continue;
          const z = 22 + side * (15 + j);
          box(x, 8.86 + j, z + side * 0.32, 0.81, 0.7, 0.2, j % 2 ? 0xf1933e : 0x285471);
          box(x, 8.6 + j, z, 0.82, 0.18, 0.75, 0x213849);
        }
  for (const x of [-17, 21]) {
    for (let i = 0; i <= 10; i++) box(x, 9, 20 + i * 0.4, 0.04, 3, 0.036, cream);
    for (let i = 0; i <= 7; i++) box(x, 7.6 + i * 0.4, 22, 0.04, 0.036, 4, cream);
  }
  box(2, 21.25, 2, 13, 5.5, 1, ink);
  for (const x of [-4, 8]) box(x, 21.23, 2.56, 0.18, 5, 0.13, 0x42d67c);
  // The pier doubles as a gateway. Leave three full blocks clear for riders.
  const pierX = 85, pierZ = 4, jade = 0x128577, seaGlass = 0x74ffdc;
  for (const side of [-1, 1]) {
    const z = pierZ + side * 4;
    solid(pierX, 6, z, 1, 5, 1, ink);
    box(pierX, 4.7, z, 1.6, 1.6, 1.6, ink);
    box(pierX, 5.52, z, 1.7, .16, 1.7, brass);
    box(pierX, 8.25, z, 1.68, .5, 1.68, jade);
    box(pierX - .52, 6.8, z, .1, 2.2, .22, seaGlass);
    for (const y of [6, 7.65, 8.5]) box(pierX, y, z, 1.24, .14, 1.24, brass);
  }
  solid(pierX, 9, pierZ, 1, 1, 9, ink);
  box(pierX, 9, pierZ, 1.7, 1.04, 9.4, ink);
  for (const y of [8.48, 9.52]) box(pierX, y, pierZ, 1.8, .1, 9.6, brass);
  caption(pierX - .86, 9, pierZ, 8.92, 1, 'OPENAI · CAMPUS LEAD').rotation.y = -Math.PI / 2;

  // Stepped surround, cut back at the corners to silhouette the mark against the sky.
  for (const [y, height, width] of [[10,1,5],[11,1,7],[14,5,9],[17,1,7],[18,1,5]]) {
    solid(pierX, y, pierZ, 1, height, width, ink);
    box(pierX, y, pierZ, .86, height, width + .36, jade);
    for (const side of [-1, 1]) {
      const edge = pierZ + side * width / 2;
      box(pierX - .53, y, edge, .14, height, .14, seaGlass);
      if (y !== 14) {
        const upper = y > 14;
        box(pierX - .53, y + (upper ? -.5 : .5), edge + side * .5, .14, .14, 1, seaGlass);
      }
    }
  }
  for (const y of [9.57, 18.5]) box(pierX - .53, y, pierZ, .14, .14, 5, seaGlass);
  flush();
  async function signs() {
    const loader = new GLTFLoader();
    const path = 'assets/brand/reliefs.glb';
    if (typeof DecompressionStream === 'undefined') return loader.loadAsync(path);
    const response = await fetch(path + '.gz');
    if (!response.ok) return loader.loadAsync(path);
    const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
    return loader.parseAsync(await new Response(stream).arrayBuffer(), '');
  }
  signs().then(({scene:letters}) => {
    function logo(name, x, y, z, width) {
      const model = letters.getObjectByName(name);
      model.traverse((o) => {
        if (!o.isMesh) return;
        o.material = new THREE.MeshBasicMaterial({ color: o.material.color, toneMapped: false });
        // Keep the programme boards behind the illuminated workbenches.
        if (name.startsWith('wm-')) o.material.color.multiplyScalar(0.58);
      });
      model.position.set(x, y, z);
      model.scale.setScalar(width);
      scene.add(model);
      return model;
    }
    const mark = logo('openai', pierX - .52, 14, pierZ, 7.1);
    mark.rotation.y = -Math.PI / 2;
    logo('tomo', 2, 21.27, 2.52, 10.8);
    logo('be-mark', 26, 19.61, -5.2, 6.1);
    content.programmes.forEach(({ name }, i) =>
      logo('wm-' + name.toLowerCase(), 18 + i * 4, 13.96, -4.18, 3.62),
    );
  });
  flush();
  exhibits({ scene, box, caption, flush });
  const greet = keepers(scene);
  const gate = crossroads({ box, solid, flush, caption, scene }, pixels);
  const animate = buildFilmIsland({ box, solid, flush, caption, scene, halos: lightFilmSet(scene) });
  return {
    get(x, y, z) {
      if (columns.get(x + ',' + z)?.some(([lo, hi]) => y >= lo && y <= hi)) return 'stone';
      // A map jump may precede the worker that builds the destination chunk.
      if (x < -140 && y >= 4 && inValley(x, z) && y <= column(x, z).h) return 'grassTop';
      if (z < -100 && z > -264 && Math.abs(x) < 101 && y >= 4 && y <= column(x, z).h) return 'grassTop';
    },
    update(camera, t, dusk) {
      for (const group of groups)
        group.visible =
          camera.position.distanceTo(group.boundingSphere.center) < group.boundingSphere.radius + 145;
      material.color.setRGB(1 - 0.65 * dusk, 1 - 0.62 * dusk, 1 - 0.4 * dusk);
      greet(t, camera.position);
      gate(t, camera.position);
      animate(t, camera.position);
    },
  };
}
