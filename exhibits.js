import * as THREE from 'three';

export const photoUrl = (id) => 'assets/stories/' + id + '.webp';

// Frames are built around the original aspect ratio. Shared pictures only need
// one texture even when the same photograph appears on several walls.
export function exhibits({ scene, box, caption, flush }) {
  const loader = new THREE.TextureLoader();
  const textures = new Map();
  const navy = 0x142633,
    gold = 0xffbf51,
    wood = 0x7b4a28;
  function frame(id, x, y, z, w, h, yaw = 0) {
    const panel = new THREE.Group();
    panel.position.set(x, y, z);
    panel.rotation.y = yaw;
    scene.add(panel);
    const backing = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.32, h + 0.32, 0.22),
      new THREE.MeshBasicMaterial({ color: id==='openai' ? 0xffffff : navy, toneMapped:false }),
    );
    panel.add(backing);
    for (const side of [-1, 1]) {
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.36, 0.1, 0.31),
        new THREE.MeshBasicMaterial({ color: gold }),
      );
      trim.position.y = side * (h / 2 + 0.15);
      panel.add(trim);
    }
    if (!textures.has(id)) textures.set(id, loader.loadAsync(id==='openai' ? 'assets/brand/openai.png' : photoUrl(id)));
    textures
      .get(id)
      .then((map) => {
        map.colorSpace = THREE.SRGBColorSpace;
        map.anisotropy = 4;
        const scale = Math.min(w / map.image.width, h / map.image.height) * (id==='openai' ? .66 : 1);
        const print = new THREE.Mesh(
          new THREE.PlaneGeometry(map.image.width * scale, map.image.height * scale),
          new THREE.MeshBasicMaterial({ map, toneMapped: false, transparent: id==='openai', side: THREE.DoubleSide }),
        );
        print.position.z = 0.13;
        panel.add(print);
      })
      .catch(() => console.warn('Exhibit unavailable', id));
  }
  // Amman and Bath, with the presentation stage built directly onto the lake.
  frame('portrait', -45.5, 13.5, 26.96, 3.4, 3.4);
  frame('innov8', 20, 10.6, -20.68, 7, 3.6, Math.PI);
  frame('interview', 32, 10.6, -20.68, 7, 3.6, Math.PI);
  frame('hackathon', -26, 14.2, -36.88, 7.45, 4.2);
  frame('morse', -18, 14, -35.1, 3.1, 4.3);
  frame('record', -13.65, 14.35, 3.61, 8, 4.95);
  frame('cup', 16.7, 14.4, 3.6, 4.35, 4.35);
  for (const x of [-13.65, 16.7]) box(x, 11, 3.36, 0.52, 4, 0.48, navy);
  for (const x of [0, 12]) {
    box(x, 10, -50, 0.6, 12, 0.65, navy);
    box(x, 16.25, -50, 1, 0.8, 1, gold);
  }
  box(6, 16.65, -50, 13.3, 0.3, 0.64, navy);
  caption(6, 15.24, -49.78, 11.6, 2, 'INCUBE  /  ZURICH');
  for (const side of [-1, 1]) {
    // The nearby library occupies the leftmost blocks of the lake.
    const x = 6 + side * 9;
    const width = 4.8;
    box(x, 5, -50, width + 1, 0.78, 5, wood);
    for (const p of [-1, 1]) {
      box(x + p * (width / 2), 6.8, -50, 0.31, 5.8, 0.31, navy);
      box(x + p * (width / 2), 10.1, -50, 0.56, 0.68, 0.56, gold);
    }
    frame(side < 0 ? 'cube' : 'pitch', x, 8, -49.48, width, 3.5);
    caption(x, 10.57, -49.3, width, 0.8, side < 0 ? 'THE TEAM' : 'THE PITCH');
  }
  frame('tesera', 6, 9, -53.65, 7, 4.1, Math.PI);
  // Above the lantern line on two posts fixed to the deck.
  for (const z of [4.5,6.38]){
    box(83.28,7.93,z,.32,5.15,.3,wood);
    box(83.28,7.5,z,.36,.19,.34,gold);
  }
  frame('openai',83,10.53,5.44,2.65,2.65,-Math.PI/2);
  box(83.22,8.51,5.44,.39,1.18,4.8,navy);
  caption(82.98,8.51,5.44,4.55,.9,'CAMPUS LEAD').rotation.y=-Math.PI/2;
  flush();
}

export function albumUI(content, walk) {
  const panel = document.querySelector('#activity');
  const $ = (id) => document.getElementById(id);
  const ticket = $('album');
  let current;
  function display(stop, index = 0, direction = 0) {
    walk.freeCursor();
    panel.replaceChildren();
    panel.classList.add('gallery');
    const [id, caption] = stop.gallery[index];
    const img = document.createElement('img');
    img.src = photoUrl(id);
    img.alt = caption;
    const text = document.createElement('p');
    text.textContent = caption;
    const title = document.createElement('h2');
    title.textContent = stop.title.split(' · ')[0] + ' / ' + (index + 1) + ' of ' + stop.gallery.length;
    panel.append(title, img, text);
    const button = (label, action) => {
      const el = document.createElement('button');
      el.textContent = label;
      el.onclick = action;
      panel.append(el);
      return el;
    };
    const step = (dir) => display(stop, (index + dir + stop.gallery.length) % stop.gallery.length, dir);
    let target;
    if (stop.gallery.length > 1) {
      const previous = button('← Previous photo', () => step(-1));
      const next = button('Next photo →', () => step(1));
      target = direction > 0 ? next : previous;
      panel.onkeydown = (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          step(e.key === 'ArrowRight' ? 1 : -1);
        }
      };
    }
    const close = button('Close', () => panel.close());
    close.className = 'dismiss';
    if (!panel.open) panel.showModal();
    (target ?? close).focus({ preventScroll: true });
    panel.scrollTop = 0;
  }
  panel.addEventListener('close', () => {
    panel.classList.remove('gallery');
    panel.onkeydown = null;
  });
  function select(stop) {
    ticket.hidden = !stop?.gallery;
    if (stop === current) return;
    current = stop;
    if (!stop?.gallery) return;
    const [image, alt] = stop.gallery[0];
    const thumb = ticket.querySelector('img');
    thumb.src = photoUrl(image);
    thumb.alt = '';
    ticket.title = alt;
    ticket.querySelector('span').textContent =
      stop.gallery.length === 1 ? 'View photo' : 'Photos · ' + stop.gallery.length;
  }
  ticket.onclick = () => {
    if (current) {
      display(current);
    }
  };
  walk.openAlbum = display;
  walk.photos = () => {
    if (!ticket.hidden) ticket.click();
  };
  return { select, display };
}
