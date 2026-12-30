import * as THREE from 'three';
export class CameraManager {
  camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, .1, 250);
  yaw = 0; pitch = .25; zoom = 6; first = false; idle = 0; ray = new THREE.Raycaster();
  update(dt, input, pos, heading, vehicle, city) {
    if (input.hit.has('KeyV')) this.first = !this.first;
    this.yaw -= input.dx * .0025;
    this.pitch = THREE.MathUtils.clamp(this.pitch + input.dy * .0025, -.6, 1.1);
    this.zoom = THREE.MathUtils.clamp(this.zoom + input.wheel * .8, 3, 14);
    this.idle = input.dx || input.dy ? 0 : this.idle + dt;
    if (vehicle && this.idle > 1) this.yaw += Math.atan2(Math.sin(heading - this.yaw), Math.cos(heading - this.yaw)) * Math.min(1, dt * 3);
    const look = new THREE.Vector3(Math.sin(this.yaw) * Math.cos(this.pitch), -Math.sin(this.pitch), Math.cos(this.yaw) * Math.cos(this.pitch));
    const head = pos.clone(); head.y += vehicle ? 1.5 : 1.7;
    if (this.first) {
      this.camera.position.copy(head).addScaledVector(new THREE.Vector3(Math.sin(heading), 0, Math.cos(heading)), .3);
      this.camera.lookAt(this.camera.position.clone().add(look));
      return;
    }
    const back = look.clone().negate(), dist = this.zoom + (vehicle ? 2 : 0);
    this.ray.set(head, back); this.ray.far = dist;
    const hit = this.ray.intersectObjects(city.solids)[0];
    this.camera.position.copy(head).addScaledVector(back, hit ? Math.max(.5, hit.distance - .4) : dist);
    this.camera.position.y = Math.max(.3, this.camera.position.y);
    this.camera.lookAt(head);
  }
}
