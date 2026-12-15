import * as THREE from 'three';
import { hub, entrance, inValley, roads } from './trails.js';
import { paths, spawn } from './village.js';

export const filmViews = {
  Rohan: [-56, -151, 0, -0.18],
  'Minas Tirith': [0, -148, 0, -0.34],
  Mordor: [57, -151, 0, -0.32],
};
export const landings = {
  career: [-37, 31, 0, -0.41],
  amman: [-43, 29, 2.0, -0.02],
  tomo: [0, 22, 0, -0.23],
  workshop: [-26, -22, 0, -0.16],
  be: [29, 6, 0.27, -0.4],
  'incube-openai': [6, -38, 0, -0.18],
  cinema: filmViews['Minas Tirith'],
  pier: [68, 4, -Math.PI / 2],
};
export function explorer({ scene, body, walk, life, content, startWalk, materials, get, preferences }) {
  const $ = (id) => document.getElementById(id);
  const panel = $('activity');
  const toast = $('discovery');
  let timeout;
  function notify(message) {
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(timeout);
    timeout = setTimeout(() => (toast.hidden = true), 3200);
  }
  function open(title) {
    walk.freeCursor();
    walk.stick = walk.look = null;
    $('stick').style.display = 'none';
    panel.replaceChildren();
    panel.scrollTop = 0;
    const h = document.createElement('h2');
    h.textContent = title;
    panel.append(h);
    const close = option('Close', () => panel.close());
    close.className = 'dismiss';
    if (!panel.open) panel.showModal();
    else close.focus({preventScroll:true});
  }
  function option(name, run) {
    const button = document.createElement('button');
    button.textContent = name;
    button.onclick = run;
    panel.append(button);
    return button;
  }
  function line(text) {
    const p = document.createElement('p');
    p.textContent = text;
    panel.append(p);
  }
  function travel([x, z, yaw, pitch]) {
    panel.close();
    startWalk(x, z, yaw, pitch);
  }
  const stops = content.stops;
  function screenings() {
    for (const [name, dest] of Object.entries(filmViews)) {
      option(name, () => travel(dest));
    }
  }
  function collection(section, focus = 0) {
    const items = content[section],
      item = items[focus];
    open(item.name);
    if (section === 'programmes') {
      const logo = document.createElement('img');
      logo.src = 'assets/brand/wm-' + item.name.toLowerCase() + '.png';
      logo.alt = '';
      logo.className = 'wordmark';
      panel.append(logo);
    }
    if (item.role) line(item.role + ' · ' + item.date);
    if (item.description) line(item.description);
    items.forEach(({ name }, i) => {
      if (i !== focus) option(name, () => collection(section, i));
    });
    option('Back to journal', () => journal(stops.findIndex((s) => s.section === section)));
  }
  function journal(index = 0) {
    const stop = stops[index];
    open(stop.title);
    if (stop.id === 'pier') {
      const a = document.createElement('a');
      a.href = content.contact;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = 'Connect on LinkedIn';
      panel.append(a);
    }
    line(stop.body);
    if (stop.gallery) option('Open photos', () => walk.openAlbum(stop));
    if (stop.id === 'cinema') screenings();
    else for (const fact of stop.cv) line(fact);
    if (stop.section)
      option(
        {
          programmes: 'All five programmes',
          projects: 'Explore projects',
          experience: 'Internships and roles',
        }[stop.section],
        () => collection(stop.section),
      );
    option('Visit', () => travel(landings[stop.id]));
    option('Next page →', () => journal((index + 1) % stops.length));
  }
  function routes() {
    open('Choose a path');
    for (const road of roads) {
      option(road.title + ' · ' + road.label, () => {
        panel.close();
        walk.arrive(road.id);
      });
    }
    option('Contact · The pier', () => travel(landings.pier));
    option('Village map', map);
  }
  function map() {
    open('World map');
    option('Back to signs', () => travel(hub));
    option('Entrance', () => travel(entrance(innerWidth / innerHeight)));
    option('All paths', routes);
    const canvas = document.createElement('canvas');
    canvas.width = 700;
    canvas.height = 500;
    canvas.style.width = '100%';
    panel.append(canvas);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#4a827d';
    ctx.fillRect(0, 0, 700, 500);
    const X = (x) => 310 + 4 * x,
      Z = (z) => 280 + 3.7 * z;
    ctx.fillStyle = '#cebe88';
    ctx.beginPath();
    ctx.ellipse(X(0), Z(0), 274, 247, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#795632';
    ctx.lineWidth = 7;
    ctx.lineJoin = 'round';
    for (const { points } of paths) {
      ctx.beginPath();
      for (const [x, , z] of points) ctx.lineTo(X(x), Z(z));
      ctx.stroke();
    }
    ctx.font = 'bold 24px Silkscreen';
    ctx.textAlign = 'center';
    function pin(x, z, label, col) {
      const a = Math.min(622, Math.max(74, X(x))),
        b = Math.min(482, Math.max(40, Z(z)));
      ctx.fillStyle = col;
      ctx.fillRect(a - 9, b - 9, 18, 18);
      ctx.fillStyle = '#15292b';
      ctx.fillText(label, a, label === 'Village' ? b + 36 : b - 16);
    }
    const locations = [
      ['Village', [spawn.x, spawn.z, spawn.yaw]],
      ...stops
        .filter((s) => s.id !== 'cinema')
        .map((s) => [
          {
            amman: 'Amman',
            career: 'AQ lab',
            tomo: 'Tomo',
            workshop: 'Bath',
            be: 'BE Hall',
            'incube-openai': 'InCube',
            pier: 'Pier',
          }[s.id],
          landings[s.id],
        ]),
    ];
    for (const [name, dest] of locations) {
      if (name !== 'AQ lab') pin(dest[0], dest[1], name, '#59402b');
      option(name, () => travel(dest));
    }
    if (!inValley(body.p.x, body.p.z) && body.p.z >= -74) pin(body.p.x, body.p.z, '', '#ec490a');
    line('North of the lake · The Lord of the Rings');
    screenings();
    option('Film journal', () => journal(stops.findIndex((s) => s.id === 'cinema')));
    line(
      inValley(body.p.x, body.p.z)
        ? 'You are at the entrance valley. Choose a destination below the map.'
        : body.p.z < -74
          ? 'You are north of the village map.'
          : 'Orange marks your position. Choose a place to travel there.',
    );
  }
  const torch = new THREE.PointLight(0xffb85b, 19, 12);
  torch.visible = false;
  scene.add(torch);
  const placed = new Map();
  const cube = new THREE.BoxGeometry();
  let wood = 6;
  function target() {
    const x = Math.round(body.p.x - Math.sin(walk.yaw) * 2),
      z = Math.round(body.p.z - Math.cos(walk.yaw) * 2);
    for (let y = Math.floor(body.p.y + 2); y >= Math.floor(body.p.y) - 4; y--)
      if (get(x, y, z)) return [x, y, z];
  }
  function build(remove) {
    const pos = target();
    if (!pos || !body.onGround) return notify('Stand on solid ground first');
    if (remove) {
      const item = placed.get(pos.join());
      if (!item) return notify('Face a block you placed to reclaim it');
      scene.remove(item);
      placed.delete(pos.join());
      wood++;
    } else {
      if (!wood) return notify('Use the axe to reclaim your planks');
      pos[1]++;
      const block = new THREE.Mesh(cube, materials.planks);
      block.position.set(...pos);
      scene.add(block);
      placed.set(pos.join(), block);
      wood--;
    }
    notify(wood + ' planks left');
  }
  function settings() {
    open('World menu');
    option('Resume', () => panel.close());
    option('Guided tour', () => {
      panel.close();
      walk.tour();
    });
    option('Choose a path', routes);
    option('Title screen', () => {
      panel.close();
      walk.titleScreen();
    });
    option('World map', map);
    option('Inventory', inventory);
    option('Controls & settings', controls);
  }
  function controls() {
    open('Controls');
    const touch = matchMedia('(pointer: coarse)').matches;
    line(touch
      ? 'Left thumb to move · Push fully or push forward twice and hold to sprint · Drag right to look'
      : 'WASD to move · Mouse or arrows to look · Shift or tap W twice and hold to sprint · E to interact');
    line(touch
      ? 'Tap Fly or double-tap Jump · Hold Up or Down · Tap Land or double-tap Up to land'
      : 'Space to jump · Double Space to fly or land · Hold Space to rise or Ctrl to descend');
    line(
      'B for signs · P for photos · M for map · H for horse · V to change view · I for inventory · C for CV',
    );
    option('Change camera', () => {
      walk.changeView();
      panel.close();
    });
    for (const [key, label] of [
      ['flight', 'Flight controls'],
      ['look', 'Mouse look without dragging'],
      ['night', 'Evening cycle'],
    ]) {
      const button = option('', () => {
        preferences[key] = !preferences[key];
        if (!preferences.flight) body.flying = false;
        refresh();
      });
      function refresh() {
        button.textContent = label + (preferences[key] ? ' · On' : ' · Off');
      }
      refresh();
    }
    for (const [key, label, min, max] of [
      ['sensitivity', 'Look sensitivity', 2, 12],
      ['fov', 'Field of view', 50, 84],
      ['range', 'View distance', 80, 145],
    ]) {
      const row = document.createElement('label');
      row.textContent = label;
      const input = document.createElement('input');
      input.type = 'range';
      input.min = min;
      input.max = max;
      input.value = preferences[key];
      input.oninput = () => {
        preferences[key] = Number(input.value);
        walk.running = null;
      };
      row.append(input);
      panel.append(row);
    }
    option($('sound').textContent, () => {
      $('sound').click();
      panel.close();
    });
  }
  const ball = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), materials.white);
  ball.visible = false;
  scene.add(ball);
  let flight = 0;
  const velocity = new THREE.Vector3();
  function kick() {
    ball.visible = true;
    flight = 2;
    ball.position.copy(body.p);
    ball.position.y += 0.62;
    velocity.set(-Math.sin(walk.yaw) * 9, 5, -Math.cos(walk.yaw) * 9);
  }
  const icons = [
    [
      'Compass',
      () => {
        walk.guide = (walk.guide + 1) % stops.length;
        notify('Tracking ' + stops[walk.guide].title);
      },
    ],
    ['Journal', () => journal(walk.guide)],
    ['Map', map],
    ['Kick ball', kick],
    [
      'Horse',
      () => {
        if (body.riding) life.mount();
        else life.call();
        notify(body.riding ? 'Mounted · Follow the lanterns' : 'On foot · Call on open ground');
      },
    ],
    [
      'Torch',
      () => {
        torch.visible = !torch.visible;
        notify(torch.visible ? 'Torch lit' : 'Torch out');
      },
    ],
    ['Axe', () => build(true)],
    ['Planks', () => build(false)],
    ['CV', () => $('cvBtn').click()],
  ];
  walk.guide = 0;
  function use(index) {
    icons[index][1]();
  }
  function inventory() {
    open('Inventory');
    icons.forEach(([name], i) =>
      option(name, () => {
        panel.close();
        use(i);
      }),
    );
    option('Feed horse', () => {
      if (life.near()) {
        life.feed();
        panel.close();
        notify('Your horse ate a carrot');
      } else line('Approach your horse first.');
    });
  }
  addEventListener('keydown', (e) => {
    if (!walk.on || panel.open || $('cvPanel').open || e.repeat) return;
    if (e.code === 'KeyI') inventory();
    if (e.code === 'KeyM') map();
    if (e.code === 'KeyH') use(4);
    if (e.code === 'KeyJ') use(1);
    if (/^Digit[1-9]$/.test(e.code)) use(Number(e.code.slice(-1)) - 1);
  });
  return {
    placed,
    settings,
    map,
    inventory,
    journal,
    routes,
    collection,
    notify,
    update(dt) {
      torch.position.copy(body.p);
      torch.position.y += 1.7;
      if (flight > 0) {
        flight -= dt;
        velocity.y -= 15 * dt;
        ball.position.addScaledVector(velocity, dt);
        ball.rotation.z += dt * 6;
        const { x, y, z } = ball.position;
        if (get(Math.round(x), Math.round(y - 0.25), Math.round(z)) && velocity.y < 0) {
          ball.position.y = Math.round(y - 0.25) + 0.76;
          velocity.y *= -0.6;
        }
        ball.visible = flight > 0;
      }
    },
  };
}
