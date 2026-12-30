import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const part = (parent, w, h, d, color, y, x = 0, z = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color }));
  m.position.set(x, y, z); parent.add(m); return m;
};
const pivot = (parent, x, y) => { const g = new THREE.Group(); g.position.set(x, y, 0); parent.add(g); return g; };
const match = { idle: /idle/i, walk: /walk/i, run: /run/i, jump: /jump/i, sit: /sit|driv/i, enter: /enter/i, exit: /exit/i };

// Uses assets/<name>.glb with AnimationMixer if present, otherwise a jointed stand-in.
export class CharacterModel {
  debugger;
  root = new THREE.Group(); t = 0; actions = {};
  constructor(name) {
    const f = name === 'female', body = this.body = new THREE.Group(), shirt = f ? 0xb8324f : 0x245a73, skin = 0xc68e68;
    this.root.add(body);
    part(body, f ? .42 : .52, .62, .28, shirt, 1.23); part(body, .32, .34, .3, skin, 1.74);
    part(body, .36, f ? .42 : .14, .16, 0x1c1210, f ? 1.73 : 1.93, 0, -.12); part(body, .36, .1, .34, 0x1c1210, 1.94);
    this.legs = [-.14, .14].map(x => { const hip = pivot(body, x, .92); part(hip, .2, .46, .22, 0x2b2b33, -.23);
      const knee = pivot(hip, 0, -.46); part(knee, .18, .46, .2, 0x2b2b33, -.23); return { hip, knee }; });
    this.arms = [-.36, .36].map(x => { const s = pivot(body, x, 1.5); part(s, .14, .64, .16, shirt, -.3); return s; });
    new GLTFLoader().load(`./assets/${name}.glb`, g => {
      body.visible = false; this.root.add(g.scene);
      this.mixer = new THREE.AnimationMixer(g.scene);
      for (const [state, re] of Object.entries(match)) {
        const clip = g.animations.find(c => re.test(c.name));
        if (clip) this.actions[state] = this.mixer.clipAction(clip);
      }
    }, undefined, () => {});
  }
  animate(state, dt) {
    if (this.mixer) {
      const next = this.actions[state] || this.actions.idle;
      if (next && next !== this.current) { this.current?.fadeOut(.2); next.reset().fadeIn(.2).play(); this.current = next; }
      return this.mixer.update(dt);
    }
    this.t += dt * (state === 'run' ? 11 : 7);
    const swing = state === 'walk' ? .55 : state === 'run' ? 1 : 0, sit = state === 'sit';
    this.body.position.y = sit ? -.4 : 0;
    this.legs.forEach(({ hip, knee }, n) => {
      const s = Math.sin(this.t + n * Math.PI);
      hip.rotation.x = sit ? -1.4 : state === 'jump' ? -.6 : s * swing;
      knee.rotation.x = sit ? 1.4 : state === 'jump' ? 1 : Math.max(0, -s) * swing;
    });
    this.arms.forEach((a, n) => a.rotation.x = sit ? -1.1 : state === 'jump' ? -2.4 : -Math.sin(this.t + n * Math.PI) * swing);
  }
}
