import * as THREE from 'three';
import { chunk, tiles } from './terrain.js';
export function stream(scene, textures) {
  let worker, fallback, last;
  try {
    worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => install(data);
    worker.onerror = () => {
      worker.terminate();
      worker = null;
      last = null;
    };
  } catch {
    // A browser that disallows module workers can still build the scene incrementally.
    worker = null;
  }
  const atlas = document.createElement('canvas');
  atlas.width = 16 * tiles.length;
  atlas.height = 16;
  tiles.forEach((tile, i) => atlas.getContext('2d').drawImage(textures[tile].image, 16 * i, 0));
  const map = new THREE.CanvasTexture(atlas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = map.minFilter = THREE.NearestFilter;
  const material = new THREE.MeshBasicMaterial({ map, vertexColors: true });
  const chunks = new Map();
  function install(data) {
    const { cx, cz, pos, uv, color, idx, cells } = data,
      key = cx + ',' + cz;
    if (!chunks.has(key) || chunks.get(key)) return;
    const entry = { cx, cz, cells };
    chunks.set(key, entry);
    if (!idx.length) return;
    const geo = new THREE.BufferGeometry();
    for (const [name, array, size] of [
      ['position', pos, 3],
      ['uv', uv, 2],
      ['color', color, 3],
    ])
      geo.setAttribute(name, new THREE.BufferAttribute(array, size));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    entry.mesh = new THREE.Mesh(geo, material);
    entry.mesh.position.set(cx * 16, 0, cz * 16);
    scene.add(entry.mesh);
  }
  return {
    get(x, y, z) {
      if (y < 4 || y >= 48) return;
      const cx = Math.floor(x / 16),
        cz = Math.floor(z / 16);
      const chunk = chunks.get(cx + ',' + cz);
      if (chunk) return tiles[chunk.cells[((x - cx * 16 + 1) * 18 + z - cz * 16 + 1) * 48 + y] - 1];
    },
    update(p) {
      const x = Math.floor(p.x / 16),
        z = Math.floor(p.z / 16);
      if (last === x + ',' + z) {
        if (fallback?.length) install(chunk(...fallback.shift()));
        return;
      }
      if (!worker) fallback = [];
      last = x + ',' + z;
      const wanted = new Set();
      for (let r = 0; r <= 10; r++)
        for (let i = -r; i <= r; i++)
          for (let j = -r; j <= r; j++) {
            if (Math.max(Math.abs(i), Math.abs(j)) !== r || Math.hypot(i, j) > 10.5) continue;
            const cx = x + i,
              cz = z + j,
              key = cx + ',' + cz;
            if (Math.hypot(cx + 0.5, cz + 0.5) < 4.8) continue;
            wanted.add(key);
            if (chunks.get(key)) continue;
            const pending = chunks.has(key);
            chunks.set(key, null);
            // The phone entrance straddles two chunks. Build the whole footprint before play.
            if (r <= 1) install(chunk(cx, cz));
            else if (!worker) fallback.push([cx, cz]);
            else if (!pending) worker.postMessage([cx, cz]);
          }
      for (const [key, entry] of chunks)
        if (!wanted.has(key)) {
          if (entry?.mesh) {
            scene.remove(entry.mesh);
            entry.mesh.geometry.dispose();
          }
          chunks.delete(key);
        }
    },
  };
}
export function seaMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 }, dusk: { value: 0 } },
    vertexShader: `
 varying vec3 p;
 void main(){
 p=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,
    fragmentShader: `
 varying vec3 p;
 uniform float time;
 uniform float dusk;
 float hash(vec2 point){
   vec3 seed=fract(point.xyx*vec3(.1031,.103,.0973));
   seed+=dot(seed,seed.yzx+33.33);
   return fract((seed.x+seed.y)*seed.z);
 }
 float swell(vec2 point){
   vec2 tile=floor(point), f=fract(point);
   f=f*f*(3.-2.*f);
   return mix(mix(hash(tile),hash(tile+vec2(1,0)),f.x),
              mix(hash(tile+vec2(0,1)),hash(tile+1.),f.x),f.y)-.5;
 }
 void main(){
   vec3 ray=normalize(p-cameraPosition);
   vec2 q=floor(p.xz*12.)/12.;
   float dist=distance(cameraPosition,p);
   float current=swell(q*vec2(.74,.29)+time*vec2(-.36,.07));
   float chop=swell(q*vec2(3.8,1.35)+time*vec2(.72,-.21)+current*1.6);
   float waves=.115*current+.088*chop;
   vec3 reflected=reflect(ray,normalize(vec3(waves,1.,.065*chop)));
   float shine=max(0.,dot(reflected,normalize(vec3(1.,.09-.23*dusk,.12))));
   vec3 horizon=vec3(1.,.57,.22);
   vec3 deep=mix(vec3(.012,.065,.145),vec3(.04,.19,.24),current+.5);
   float fresnel=pow(1.-clamp(reflected.y,0.,1.),8.);
   vec3 col=mix(deep,vec3(.66,.43,.23),fresnel);
   float glitter=smoothstep(.15,.38,chop)*pow(shine,315.);
   col+=vec3(1.,.44,.11)*(pow(shine,88.)*.62+glitter*6.);
   col+=vec3(.07,.14,.17)*smoothstep(.33,.48,chop);
   gl_FragColor=vec4(mix(col,horizon,smoothstep(65.,145.,dist))*mix(vec3(1.),vec3(.03,.1,.28),dusk),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
  });
}
