import * as THREE from 'three';

// Original residents. Both the interaction radius and the animation use the
// same world coordinates.
export const residents = [
  {
    name: 'Mira',
    job: 'Projectionist',
    x: -1.45,
    y: 6.5,
    z: -156,
    coat: 0x2856a0,
    hat: 0xffb142,
    line: 'The white city has seven terraces and no lift. On the bright side, that makes every screening a leg day.',
    answer: 'Take the stairs',
    reply: 'The blue stripe runs all the way to the highest tower. The view is worth it.',
  },
  {
    name: 'Pip',
    job: 'Stable keeper',
    x: -57.45,
    y: 6.5,
    z: -157.8,
    coat: 0x417456,
    hat: 0xe3a04c,
    line: 'I was promised a cavalry charge. So far I have one rider and a horse who stops for every patch of grass.',
    answer: 'Call a horse',
    reply: 'Press H on open ground or use the horse in your inventory. Hold Shift for a gallop.',
  },
  {
    name: 'Cinder',
    job: 'Volcano caretaker',
    x: 55.6,
    y: 6.5,
    z: -157.8,
    coat: 0xa23422,
    hat: 0x42425c,
    line: 'The furnace has been running for a thousand years. Somebody left it on preheat.',
    answer: 'What is that glow?',
    reply: 'The brass rings above the gate measure the heat. When they line up, I take my lunch break.',
  },
  {
    name: 'Nell',
    job: 'Trail guide',
    x: -226,
    y: 8.5,
    z: 10,
    coat: 0x31694d,
    hat: 0xd09452,
    line: 'Welcome to Osama’s Craft. Each coloured road ends in a gateway. Walk through one to visit that part of Osama’s story.',
    answer: 'How do I get back?',
    reply: 'Use Back to signs or press B. The map also takes you straight to the pier.',
  },
];
export function keepers(scene) {
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial(), 650);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const temp = new THREE.Object3D(),
    tint = new THREE.Color();
  let count;
  function piece(x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) {
    temp.position.set(x, y, z);
    temp.rotation.set(rx, ry, rz);
    temp.scale.set(w, h, d);
    temp.updateMatrix();
    mesh.setMatrixAt(count, temp.matrix);
    mesh.setColorAt(count++, tint.set(c));
  }
  const brass = 0xc67927,
    amber = new THREE.Color(3, 0.63, 0.05),
    hot = new THREE.Color(5, 2.6, 0.36);
  function furnace(t) {
    // Three counter-rotating brass armatures around a suspended hot core.
    for (let j = 0; j < 3; j++) {
      const radius = 5 - j * 1.06,
        tilt = Math.sin(t * 0.44 + j * 1.9) * 1.12;
      for (let i = 0; i < 52; i++) {
        const a = (i * Math.PI) / 26 + t * (j === 1 ? -0.23 : 0.28);
        const x = radius * Math.sin(a),
          y = radius * Math.cos(a);
        piece(
          57 + x * Math.cos(tilt),
          25 + y,
          -175 + x * Math.sin(tilt),
          0.71,
          0.56,
          0.54,
          i % 4 ? brass : hot,
          0,
          -tilt,
          -a,
        );
      }
    }
    const pulse = 1.85 + 0.22 * Math.sin(t * 1.85);
    piece(57, 25, -175, pulse, pulse, pulse, hot, 0.61, t, 0.8);
    for (let i = 0; i < 58; i++) {
      const f = (i * 0.319 + t * 0.22) % 1,
        angle = i * 7.12 + t * 0.58;
      const radius = f * 4.4 + 1,
        s = 0.38 * (1 - f);
      piece(57 + Math.sin(angle) * radius, 24 + f * 8, -175 + Math.cos(angle) * radius, s, s * 2.5, s, amber);
    }
  }
  // Short passes beside the vending kiosk. Both boots and the ball use
  // the same phase, so contact happens at the ends of the ball's path.
  function training(t) {
    const tick = t / 1.28 + 0.5;
    const u = tick % 1,
      direction = Math.floor(tick) % 2 ? -1 : 1;
    const z = 34 + direction * (u - 0.5) * 6;
    const x = -42.2;
    const y = 9.93 + 2.5 * u * (1 - u);
    piece(x, 9.55, z, 0.72, 0.02, 0.57, 0x2b4620);
    piece(x, y, z, 0.55, 0.55, 0.55, 0xfffdf4, z * 2.7);
    piece(x + 0.28, y, z, 0.035, 0.23, 0.23, inkBlue, z * 2.7);
    for (const side of [-1, 1]) {
      const kit = side === 1 ? 0x0d815a : 0xf08626;
      const az = 34 + side * 3.88;
      const kick = Math.max(0, 1 - Math.abs(az - z - side * 0.88) * 1.18);
      piece(x, 9.55, az, 1.04, 0.025, 0.8, 0x284922);
      for (const leg of [-1, 1]) {
        const swing = leg === 1 ? kick : 0;
        piece(x + leg * 0.16, 9.9, az - side * 0.29 * swing, 0.28, 0.68, 0.29, 0xf3e8cd, side * 0.86 * swing);
        piece(
          x + leg * 0.16,
          9.66 + swing * 0.18,
          az - side * (0.08 + 0.47 * swing),
          0.3,
          0.24,
          0.47,
          inkBlue,
        );
        piece(x + leg * 0.39, 10.57, az, 0.2, 0.6, 0.28, kit, 0, 0, leg * 0.23);
      }
      piece(x, 10.24, az, 0.64, 0.32, 0.48, inkBlue);
      piece(x, 10.63, az, 0.59, 0.62, 0.47, kit);
      piece(x, 10.63, az - side * 0.24, 0.09, 0.59, 0.025, 0xffeed7);
      piece(x, 11.23, az, 0.62, 0.6, 0.59, 0xba7444);
      piece(x, 11.5, az, 0.68, 0.26, 0.63, inkBlue);
      piece(x, 11.29, az + side * 0.22, 0.65, 0.24, 0.22, inkBlue);
      for (const eye of [-1, 1]) piece(x + 0.14 * eye, 11.23, az - side * 0.31, 0.085, 0.09, 0.05, inkBlue);
    }
  }
  function inspector(t) {
    const y=12.98+Math.sin(t*1.91)*.14;
    const mint=0x65f9d5;
    piece(-37,y,25.72,3.31,2.36,1.85,0xeff6ee);
    piece(-37,y,26.7,2.94,1.91,.31,inkBlue);
    piece(-37,y+1.48,25.6,.18,.78,.18,inkBlue);
    piece(-37,y+1.92,25.6,.4,.38,.4,0xff993f);
    const blink=Math.sin(t*1.7)<-.97?.1:.68;
    for(const side of [-1,1]){
      piece(-37+side*.64+.15*Math.sin(t),y+.08,26.9,.36,blink,.18,mint);
      piece(-37+side*1.78,y,25.88,.36,1.19,1.27,0x28777d);
      piece(-37+side*1.99,y+.06,25.88,.18,.68,.76,mint);
      piece(-37+side*1.48,11.38+.08*Math.sin(t*4*side),26.2,.77,.58,.7,0xffa03c);
    }
    for(let k=0;k<5;k++){
      const score=[9,6,4,7,6][k];
      const level=Math.min(score,Math.floor(10*(.5+.5*Math.cos(t*1.6+k*.25))));
      piece(-36.3+k*.64,18.48+level*.34,23.23,.47,.24,.1,mint);
    }
  }
  function buildNight(t) {
    for(const [x,z,shirt,skin,hair] of [[24.62,.17,0xd85239,0x9f5334,0x251828],[27.42,-1.86,0x24c8ae,0xf5b670,0x572c1a],[29.63,.32,0xf2aa33,0x945137,0x2b1e22],[32.5,-1.85,0x5986f6,0xedb881,0x734129]]){
      const sway=.08*Math.sin(t*1.8+x);
      const facing=z<0?1:-1;
      for(const side of [-1,1]){
        piece(x+side*.19,10.6+sway,z+.53*facing,.12,.13,.075,inkBlue);
        piece(x+side*.26,8.51,z,.43,1.16,.51,0x33354c);
        piece(x+side*.26,8.02,z+.1*facing,.44,.26,.73,0xe9e7d4);
        piece(x+side*.59,9.66+sway,z+.36*facing,.33,.4,1,shirt,.1*side);
        piece(x+side*.59,9.65+.076*Math.sin(6*t+side+x),z+.98*facing,.27,.26,.35,skin);
      }
      piece(x,9.55+sway,z,.91,1.14,.65,shirt);
      piece(x,10.55+sway,z+.09*facing,.92,.88,.85,skin);
      piece(x,10.93+sway,z-.06,.98,.41,.97,hair);
      piece(x,10.6+sway,z-.3*facing,.92,.48,.26,hair);
      piece(x,10.02+sway,z-.32*facing,.88,.27,.26,shirt);
    }
  }
  function opticalLink(t) {
    const bright=new THREE.Color(1.7,2.5,1.2);
    // A long dash followed by three dots is B.
    for(const [offset,len] of [[0,1.1],[1.5,.32],[2.18,.32],[2.86,.32]]){
      const x=-19.3+((t*1.57+offset+.3)%3.68);
      piece(x,14,-30.7,len,.19,.32,bright);
    }
  }
  const inkBlue = 0x192334;
  return (t, camera) => {
    count = 0;
    if(Math.hypot(camera.x+37,camera.z-25)<50)inspector(t);
    if(Math.hypot(camera.x-27,camera.z)<50)buildNight(t);
    if(Math.hypot(camera.x+17,camera.z+30)<48)opticalLink(t);
    if (Math.hypot(camera.x + 42, camera.z - 34) < 65) training(t);
    if (Math.hypot(camera.x - 57, camera.z + 175) < 112) furnace(t);
    for (const { x, y, z, coat, hat } of residents) {
      const d = Math.hypot(camera.x - x, camera.z - z);
      if (d > 73) continue;
      const bob = 0.045 * Math.sin(t * 2 + x),
        wave = d < 15 ? 0.85 + 0.39 * Math.sin(t * 4) : -0.97;
      for (const s of [-1, 1]) {
        piece(x + s * 0.19, y + 0.34, z, 0.31, 0.65, 0.36, 0x382630);
        piece(x + s * 0.19, y + 0.11, z + 0.065, 0.35, 0.23, 0.52, 0x191e24);
      }
      piece(x, y + 1 + bob, z, 0.8, 0.88, 0.45, coat);
      piece(x, y + 0.8 + bob, z, 0.88, 0.16, 0.48, 0x4c3322);
      piece(x, y + 0.8 + bob, z + 0.26, 0.18, 0.15, 0.06, 0xffb534);
      piece(x, y + 1.74 + bob, z, 0.79, 0.73, 0.69, 0xd39165);
      piece(x, y + 2.16 + bob, z, 0.86, 0.32, 0.78, hat);
      piece(x, y + 2.06 + bob, z + 0.09, 1.09, 0.13, 1.05, hat);
      piece(x, y + 2.33 + bob, z, 0.57, 0.16, 0.59, hat);
      for (const s of [-1, 1]) {
        piece(x + s * 0.17, y + 1.76 + bob, z + 0.352, 0.096, 0.128, 0.05, 0x141820);
        const a = s === 1 ? wave : -1.24;
        piece(
          x + s * (0.41 + 0.36 * Math.cos(a)),
          y + 1.3 + bob + 0.36 * Math.sin(a),
          z,
          0.78,
          0.28,
          0.34,
          coat,
          0,
          0,
          s * a,
        );
        piece(
          x + s * (0.41 + 0.8 * Math.cos(a)),
          y + 1.3 + bob + 0.8 * Math.sin(a),
          z,
          0.25,
          0.26,
          0.29,
          0xd39165,
        );
      }
      piece(x, y + 1.54 + bob, z + 0.36, 0.2, 0.054, 0.05, 0x5f3023);
      piece(x, y + 2.88 + bob * 2, z, 0.24, 0.24, 0.24, hot, 0.6, t, 0.8);
    }
    mesh.count = count;
    mesh.visible = count > 0;
    if (count) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
    }
  };
}
