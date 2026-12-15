import * as THREE from 'three';
const v = (a) => new THREE.Vector3(...a);
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const clamp = (t) => Math.max(0, Math.min(1, t));

// Each click starts from the actual camera position, even during a previous flight.
export function fly(camera, controls, tour, shot, seconds, reduced) {
  const portrait = camera.aspect < 1;
  const at = v(shot.at);
  const end = v(portrait && shot.camP ? shot.camP : shot.cam);
  if (reduced) {
    camera.position.copy(end);
    controls.target.copy(at);
    return;
  }
  // Frame the cube and the lab from opposite sides. A flatter pass along the
  // stadium contrasts with the high climb into the film valley.
  const side = { career: .26, workshop: .23, be: -.09, cinema: -.25, pier: .19 }[shot.id] ?? -.12;
  const lift = { career: 4, workshop: 5, be: 3, cinema: 14, pier: 4 }[shot.id] ?? 6;
  const high = end
    .clone()
    .sub(at)
    .multiplyScalar(1.18)
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), side)
    .add(at);
  high.y += lift;
  const distance = tour.fromPos.distanceTo(high);
  const hop = { be: .76, workshop: .76, 'incube-openai': .76, career: .61 }[shot.id];
  const travel = tour.first ? 0 : hop ?? Math.min(1.7, 0.77 + distance * 0.0054);
  if (seconds < travel) {
    const f = ease(seconds / travel);
    camera.position.lerpVectors(tour.fromPos, high, f);
    const arch = Math.sin(Math.PI * f);
    const rise = { be: 14, career: 18, workshop: 21, cinema: 32 }[shot.id] ?? 25;
    camera.position.y += arch * Math.min(rise, distance * 0.4);
    camera.position.x += arch * Math.min(12,distance*.13) * Math.sign(side);
    controls.target.lerpVectors(tour.fromAt, at, hop ? ease(clamp(seconds / (hop * .8))) : f);
  } else {
    const arrival = seconds - travel;
    camera.position.lerpVectors(high, end, ease(clamp(arrival / 1.65)));
    camera.position.lerp(at, 0.065 * ease(clamp((arrival - 1.65) / 5)));
    controls.target.copy(at);
  }
}
