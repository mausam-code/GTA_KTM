import * as THREE from 'three';
export const SIZE = 60;
const cube = new THREE.BoxGeometry(1, 1, 1), cone = new THREE.ConeGeometry(1, 1, 4);
const mat = c => new THREE.MeshLambertMaterial({ color: c });
const walls = [0xa9503a, 0xd8b375, 0xe6d9bd, 0x8fa79b, 0xc77f6b].map(mat);
const road = mat(0x3d3d42), ground = mat(0x9a8f78), dark = mat(0x4a2c22), gold = mat(0xd99a1e), line = mat(0xeee6c8);
const hash = (i, j, k = 0) => { const n = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return n - Math.floor(n); };
export const isTemple = (i, j) => hash(i, j, 9) < .12;

// Only chunks near the player exist. Each is generated from its coordinates, so it is always the same.
export class CityManager {
  chunks = new Map();
  constructor(scene) { this.scene = scene; }
  update(p) {
    const ci = Math.floor(p.x / SIZE), cj = Math.floor(p.z / SIZE);
    for (const [key, c] of this.chunks)
      if (Math.abs(c.i - ci) > 3 || Math.abs(c.j - cj) > 3) { this.scene.remove(c.group); this.chunks.delete(key); }
    for (let i = ci - 2; i <= ci + 2; i++) for (let j = cj - 2; j <= cj + 2; j++)
      if (!this.chunks.has(`${i},${j}`)) this.chunks.set(`${i},${j}`, this.build(i, j));
  }
  build(i, j) {
    const group = new THREE.Group(), solids = [], boxes = [], ox = i * SIZE, oz = j * SIZE;
    const add = (m, x, y, z, w, h, d, geo = cube) => {
      const o = new THREE.Mesh(geo, m); o.position.set(ox + x, y, oz + z); o.scale.set(w, h, d); group.add(o); return o;
    };
    const solid = (o, x, z, w, d) => { solids.push(o); boxes.push([ox + x - w / 2, ox + x + w / 2, oz + z - d / 2, oz + z + d / 2]); };
    add(ground, 30, -.6, 30, 60, 1, 60);
    add(road, 0, -.08, 30, 12, .2, 60); add(road, 30, -.075, 0, 60, .2, 12);
    for (let t = 10; t < 55; t += 8) { add(line, 0, .03, t, .2, .02, 3); add(line, t, .03, 0, 3, .02, .2); }
    if (isTemple(i, j)) {
      solid(add(walls[0], 30, 2, 30, 12, 4, 12), 30, 30, 12, 12);
      for (let n = 0; n < 3; n++) add(dark, 30, 5 + n * 3.4, 30, 12 - n * 3, 2.4, 12 - n * 3, cone).rotation.y = Math.PI / 4;
      add(gold, 30, 14, 30, 1, 2.5, 1, cone);
    } else for (const [a, x] of [18, 42].entries()) for (const [b, z] of [18, 42].entries()) {
      const k = a * 2 + b, w = 13 + hash(i, j, k) * 6, d = 13 + hash(i, j, k + 4) * 6, h = 6 + hash(i, j, k + 8) * 11;
      solid(add(walls[Math.floor(hash(i, j, k + 12) * walls.length)], x, h / 2, z, w, h, d), x, z, w, d);
      add(dark, x, h + .2, z, w + .8, .4, d + .8);
      for (let y = 2; y < h - 1; y += 3) add(dark, x, y, z, w + .12, 1.1, d * .7);
    }
    this.scene.add(group);
    return { i, j, group, solids, boxes };
  }
  blocked(x, z, r) {
    for (const c of this.chunks.values()) for (const [x0, x1, z0, z1] of c.boxes)
      if (x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r) return true;
    return false;
  }
  get solids() { return [...this.chunks.values()].flatMap(c => c.solids); }
}
