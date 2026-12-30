import * as THREE from 'three';
import { CharacterModel } from './CharacterModel.js';
export class Player {
  pos = new THREE.Vector3(3, 0, 8); heading = 0; vy = 0; name = 'male';
  constructor(scene) { this.scene = scene; this.models = {}; this.use('male'); }
  use(name) {
    if (this.model) this.scene.remove(this.model.root);
    this.name = name; this.model = this.models[name] ||= new CharacterModel(name); this.scene.add(this.model.root);
  }
  update(dt, input, yaw, city) {
    const f = input.axis('KeyW', 'KeyS'), r = input.axis('KeyD', 'KeyA');
    const run = input.down('ShiftLeft') || input.down('ShiftRight');
    let state = 'idle';
    if (f || r) {
      const dir = Math.atan2(Math.sin(yaw) * f - Math.cos(yaw) * r, Math.cos(yaw) * f + Math.sin(yaw) * r);
      const step = (run ? 8 : 3.5) * dt, x = this.pos.x + Math.sin(dir) * step, z = this.pos.z + Math.cos(dir) * step;
      if (!city.blocked(x, this.pos.z, .35)) this.pos.x = x;
      if (!city.blocked(this.pos.x, z, .35)) this.pos.z = z;
      this.heading += Math.atan2(Math.sin(dir - this.heading), Math.cos(dir - this.heading)) * Math.min(1, dt * 12);
      state = run ? 'run' : 'walk';
    }
    if (input.hit.has('Space') && this.pos.y === 0) this.vy = 6;
    this.vy -= 18 * dt; this.pos.y = Math.max(0, this.pos.y + this.vy * dt);
    if (this.pos.y === 0) this.vy = 0; else state = 'jump';
    this.sync(); this.model.animate(state, dt);
  }
  sync() { this.model.root.position.copy(this.pos); this.model.root.rotation.y = this.heading; }
}
