import * as THREE from 'three';
const box = (g, w, h, d, c, x, y, z) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: c }));
  m.position.set(x, y, z); g.add(m);
};
const wheel = (g, r, t, x, z) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, t, 14), new THREE.MeshLambertMaterial({ color: 0x151515 }));
  m.rotation.z = Math.PI / 2; m.position.set(x, r, z); g.add(m);
};
export class Vehicle {
  speed = 0; root = new THREE.Group();
  constructor(scene, type, x, z) {
    this.type = type; const g = this.root, bike = type === 'bike';
    if (bike) {
      for (const s of [-.8, .8]) wheel(g, .42, .18, 0, s);
      box(g, .32, .35, 1.2, 0xc4321f, 0, .78, 0); box(g, .36, .12, .65, 0x151515, 0, 1, -.25); box(g, .8, .08, .08, 0x222222, 0, 1.25, .65);
    } else {
      for (const a of [-1, 1]) for (const b of [-1.3, 1.3]) wheel(g, .42, .3, a, b);
      box(g, 2, .6, 4, 0x1f6f78, 0, .75, 0); box(g, 1.8, .65, 2, 0x16303a, 0, 1.38, -.25); box(g, 1.85, .1, 2.05, 0x1f6f78, 0, 1.75, -.25);
    }
    this.max = bike ? 30 : 36; this.turn = bike ? 2.2 : 1.6; this.radius = bike ? .5 : 1.1; this.seat = bike ? .15 : -.05;
    g.position.set(x, 0, z); scene.add(g); this.home = g.position.clone();
  }
  get pos() { return this.root.position; }
  get heading() { return this.root.rotation.y; }
  drive(dt, input, city) {
    const gas = input.axis('KeyW', 'KeyS'), steer = input.axis('KeyD', 'KeyA');
    this.speed += gas * (gas * this.speed < 0 ? 35 : 14) * dt;
    this.speed *= Math.pow(input.down('Space') ? .15 : gas ? .9 : .5, dt);
    this.speed = THREE.MathUtils.clamp(this.speed, -8, this.max);
    this.root.rotation.y -= steer * this.turn * THREE.MathUtils.clamp(this.speed / 8, -1, 1) * dt;
    this.root.rotation.z = this.type === 'bike' ? steer * .3 * Math.min(1, Math.abs(this.speed) / 15) : 0;
    const fx = Math.sin(this.heading), fz = Math.cos(this.heading);
    const x = this.pos.x + fx * this.speed * dt, z = this.pos.z + fz * this.speed * dt, len = this.type === 'bike' ? .8 : 1.5;
    if ([-len, 0, len].some(o => city.blocked(x + fx * o, z + fz * o, this.radius))) this.speed *= -.25;
    else this.pos.set(x, 0, z);
  }
  reset() { this.speed = 0; this.root.position.copy(this.home); this.root.rotation.set(0, 0, 0); }
}
