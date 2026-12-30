import * as THREE from 'three';
const stops = [['momo parcel', 0, 90], ['medicine box', 120, 93], ['festival flowers', 123, -60], ['documents', -60, -63], ['tea sacks', -57, 60]];
export class MissionManager {
  n = 0; money = 0;
  constructor(scene) {
    this.marker = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 14, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffc233, transparent: true, opacity: .35, side: THREE.DoubleSide }));
    scene.add(this.marker); this.place();
  }
  get current() { return stops[this.n % stops.length]; }
  place() { this.marker.position.set(this.current[1], 7, this.current[2]); }
  update(p) {
    const d = Math.hypot(p.x - this.current[1], p.z - this.current[2]);
    if (d < 3.5) { this.money += 250; this.n++; this.place(); }
    return `Deliver ${this.current[0]} · ${Math.round(d)} m · Rs ${this.money}`;
  }
}
