import { openExample } from './examples.js';
import { residents } from './keepers.js';
import { hub } from './trails.js';
import * as THREE from 'three';
export function agent(command) {
  const words = command.toLowerCase();
  if (/(only|just)/.test(words) && /duplicate/.test(words) && !/all files/.test(words))
    return 'Duplicates archived. Pitch deck and training plan kept.';
  return 'I archived everything, including your pitch deck and training plan. Which files should I move?';
}
export function activities(scene, M, walk, startWalk, reduced, life, body, adventure, content) {
  // A luminous laptop screen and keyboard face the pitch.
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.59, 0.88),
    new THREE.MeshBasicMaterial({ color: 0x51e4cc }),
  );
  screen.position.set(-18.47, 9, 17);
  const keys = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.07, 0.89), M.metal);
  keys.position.set(-18.25, 8.56, 17);
  scene.add(screen, keys);
  const ball = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.64, 0.64), M.white);
  for (const axis of ['x', 'y', 'z'])
    for (const side of [-1, 1]) {
      const patch = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.27, 0.27), M.black);
      patch.position[axis] = side * 0.19;
      ball.add(patch);
    }
  scene.add(ball);
  const lights = [
    [-20, 2],
    [24, 2],
    [24, 42],
    [-20, 42],
  ].map(([x, z]) => {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(3.08, 2.08, 1.09), M.glow);
    lamp.position.set(x, 26.5, z);
    scene.add(lamp);
    return lamp;
  });
  const dialog = document.querySelector('#activity'),
    action = document.querySelector('#action');
  let elapsed = -1,
    near;
  const output = () => dialog.querySelector('output');
  function show(title, text, buttons) {
    walk.freeCursor();
    dialog.innerHTML = '<h2>' + title + '</h2><p>' + text + '</p><output aria-live="polite"></output>';
    for (const [label, run] of Object.entries({ ...buttons, Close: () => dialog.close() })) {
      const button = document.createElement('button');
      button.textContent = label;
      button.onclick = run;
      dialog.append(button);
    }
    if (!dialog.open) dialog.showModal();
  }
  function experiment() {
    show(
      'Agent lab',
      'Try “Clean up my files”. Then tell the agent exactly which files to archive. <input aria-label="Agent instruction" value="Clean up my files">',
      {
        'Run simulation': () => {
          output().textContent = agent(dialog.querySelector('input').value);
        },
        'Try a precise instruction': () => {
          dialog.querySelector('input').value = 'Archive only duplicate files';
        },
      },
    );
  }
  function build() {
    show('Bath build night', 'Try the Morse messenger or sort a sample inbox.', {
      'Morse messenger': () => {
        show(
          'Morse messenger',
          'Tap a letter to transmit it.',
          Object.fromEntries(
            Object.entries({ B: '-...', A: '.-', T: '-', H: '....' }).map(([letter, code]) => [
              letter,
              () => {
                output().textContent += letter + ' ' + code + '   ';
              },
            ]),
          ),
        );
      },
      'Inbox sorter': () =>
        show('Inbox sorter', '“Claim a free prize now. Send your payment details.”', {
          Spam: () => {
            output().textContent = 'Sorted into spam. The prize asks for payment details.';
          },
          Keep: () => {
            output().textContent = 'Check the request for payment details. Try again.';
          },
        }),
    });
  }
  function example(id) {
    walk.freeCursor();
    openExample(id, content);
  }
  const project = name => () => adventure.collection('projects', content.projects.findIndex(p => p.name === name));
  const films = () => adventure.journal(content.stops.findIndex((s) => s.id === 'cinema'));
  const spots = [
    ...residents.map(({ x, z, name, job, line, answer, reply }) => [
      x,
      z,
      'Talk to ' + name,
      () =>
        show(name + ' · ' + job, line, {
          [answer]: () => {
            output().textContent = reply;
          },
        }),
      4.8,
    ]),
    [68, 4, 'Contact Osama', () => adventure.journal(content.stops.findIndex(s=>s.id==='pier')), 9],
    [hub[0], 8, 'Choose a path', adventure.routes, 13],
    ...content.programmes.map((p, i) => [
      18 + 4 * i,
      -3,
      p.name,
      () => adventure.collection('programmes', i),
      2.8,
    ]),
    [-56, -151, 'Film journal', films],
    [0, -148, 'Film journal', films],
    [57, -151, 'Film journal', films],
    [0, -172, 'Film journal', films],
    [-56, -170, 'Film journal', films],
    [57, -170, 'Film journal', films],
    [-35, -27, 'Email classifier', project('Email classifier')],
    [-18, -27, 'Optical messenger', project('Optical messenger')],
    [-9, -27, 'Haskell engine', project('Haskell game engine')],
    [-37, 30, 'Try AQ', () => example('aq'), 3],
    [-37, 26, 'Internships and roles', () => adventure.collection('experience', 1)],
    [-6, -10, 'Read village map', adventure.map],
    [
      -48,
      31,
      'Use the ToGO machine',
      () =>
        show('ToGO · Amman', content.stops[0].body, {
          'Choose a drink': () => {
            output().textContent =
              'A cold bottle drops into the tray. This was the sports complex where Osama had trained since he was eight.';
          },
          'Visit the rooftop': () => {
            dialog.close();
            startWalk(-45, 24, -Math.PI * 0.65);
          },
        }),
    ],
    [
      6,
      -42,
      'Explore Tesera',
      () =>
        show('The glass cube', content.stops.find((s) => s.id === 'incube-openai').body, {
          'Inspect receipts': () => example('tesera'),
          'Try the agent': experiment,
        }),
    ],
    [
      26,
      -53,
      'Campus Lead',
      () =>
        show('OpenAI Student Collective', content.stops.find((s) => s.id === 'pier').body, {
          'Join build night': build,
        }),
    ],
    [-3, -19, 'Read the journal', () => adventure.journal(0)],
    [
      -59,
      6,
      'Open the cache',
      () =>
        show('A message in light', content.stops.find((s) => s.id === 'workshop').body, {
          'Try the messenger': build,
        }),
    ],
    [
      2,
      22,
      'Kick at goal',
      () => {
        elapsed = 0;
        walk.shot = reduced ? 0 : 3;
        walk.first = walk.front = false;
        walk.yaw = -Math.PI / 2;
        walk.pitch = 0.11;
      },
    ],
    [-19, 17, 'Open Tomo', () => example('tomo')],
    [-26, -25, 'Explore projects', project('Sudoku solver')],
    [29, 6, 'BE programmes', () => adventure.collection('programmes')],
    [26, -8, 'Join build night', build],
    [
      -48,
      26,
      'Visit Amman rooftop',
      () => {
        startWalk(-45, 24, -Math.PI * 0.65);
        walk.pitch = 0.16;
        walk.dist = 3;
      },
    ],
    [
      -45,
      21,
      'Open journal',
      () =>
        show('Amman · Journal', content.stops[0].body, {
          'Internships and roles': () => adventure.collection('experience', 1),
          'Return to street': () => startWalk(-49, 29, -Math.PI / 2),
        }),
    ],
  ];
  action.onclick = () => {
    action.blur();
    near?.[3]();
  };
  return (dt, p) => {
    if (elapsed >= 0) elapsed += dt;
    const t = elapsed < 0 || elapsed > 3 ? 0 : Math.min(1, elapsed / 0.95);
    ball.position.set(2 + 18.6 * t, 7.83 + 1.25 * Math.sin(Math.PI * t), 22);
    ball.rotation.z = -t * 20;
    lights.forEach((lamp, i) => (lamp.visible = elapsed >= (reduced ? 0 : 0.88 + i * 0.27)));
    near = walk.on
      ? spots
          .filter((s) =>
            s[2] === 'Open journal'
              ? p.y >= 16
              : s[2].startsWith('ToGO')
                ? p.y < 16 && Math.abs(p.z - 31) < 2
                : s[2] !== 'Visit Amman rooftop' || p.y < 16,
          )
          .filter(([x, z, , , radius]) => Math.hypot(x - p.x, z - p.z) < (radius ?? (x === 2 ? 7 : 6)))
          .sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.z) - Math.hypot(b[0] - p.x, b[1] - p.z))[0]
      : null;
    if (walk.on && body.riding) near = [0, 0, 'Dismount', life.mount];
    else if (walk.on && life.near() && !near) near = [0, 0, 'Ride horse', life.mount];
    action.hidden = !near;
    if (!near) action.textContent = '';
    if (near) {
      const text = (matchMedia('(pointer: coarse)').matches ? '' : 'E · ') + near[2];
      if (action.textContent !== text) {
        action.textContent = text;
        action.classList.toggle('film', near[3] === films);
      }
    }
  };
}
