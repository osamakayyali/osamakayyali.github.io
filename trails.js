// Distances are measured from the compass rose. North is negative Z.
export const hub = [-220, 19, 0, -0.045];
export function entrance(aspect = 1) {
  // Back up on tall phones so the stone letters stay in frame.
  return [hub[0], aspect < 0.62 ? 64 : 54, 0, -0.17];
}
export const roads = [
  ['amman', 'Amman', 'Football & ToGO', 0xe09346],
  ['career', 'AQ lab', 'Agents & work', 0x7fabe1],
  ['be', 'BE Hall', 'Bath Entrepreneurs', 0xff7641],
  ['tomo', 'Tomo', 'Clubs & leagues', 0x43c394],
  ['workshop', 'Bath', 'Personal projects', 0xe1bd52],
  ['incube-openai', 'InCube', 'Zurich & Tesera', 0x48c9e3],
  ['cinema', 'Cinema', 'The Lord of the Rings', 0xc24a36],
].map(([id, title, label, color], i) => ({ id, title, label, color, angle: ((i - 3) * Math.PI) / 5 }));
export function point(road, d, offset = 0) {
  const a = road.angle;
  return [hub[0] + Math.sin(a) * d + Math.cos(a) * offset, -Math.cos(a) * d + Math.sin(a) * offset];
}
export function inValley(x, z) {
  return Math.hypot(x - hub[0], z - 10) < 78;
}
export function pathAt(x, z) {
  const bearing = Math.atan2(x - hub[0], -z);
  return roads.find((r) => Math.abs(r.angle - bearing) < Math.PI / 10);
}
export function chapterAt(x, z) {
  const road = pathAt(x, z);
  if (!road) return;
  const [cx, cz] = point(road, 32);
  if (Math.hypot(x - cx, z - cz) < 2.55) return road.id;
}
