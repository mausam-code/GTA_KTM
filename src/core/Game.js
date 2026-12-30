import * as THREE from 'three';
import { InputManager } from './InputManager.js';
import { CityManager } from '../world/CityManager.js';
import { Player } from '../player/Player.js';
import { Vehicle } from '../vehicles/Vehicle.js';
import { CameraManager } from '../camera/CameraManager.js';
import { MissionManager } from '../missions/MissionManager.js';
import { UI } from '../ui/UI.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); renderer.setSize(innerWidth, innerHeight);
document.body.prepend(renderer.domElement);
const canvas = renderer.domElement, scene = new THREE.Scene();
scene.background = new THREE.Color(0xb9cfd8); scene.fog = new THREE.Fog(0xb9cfd8, 60, 140);
const sun = new THREE.DirectionalLight(0xfff0d0, 2); sun.position.set(30, 60, 20);
scene.add(sun, new THREE.HemisphereLight(0xdcecff, 0x6b5a48, 1.6));

const input = new InputManager(canvas), city = new CityManager(scene), player = new Player(scene), view = new CameraManager();
const vehicles = [new Vehicle(scene, 'bike', 4, 14), new Vehicle(scene, 'car', -3, 22)];
const mission = new MissionManager(scene), ui = new UI();
let driving = null, move = null, task = '';
const state = () => ({ focus: driving ? driving.pos : player.pos, mission, vehicles });
const lock = () => canvas.requestPointerLock()?.catch?.(() => {});
const resume = () => { ui.show(null); lock(); };
document.getElementById('panel').onclick = () => ui.open === 'pause' && resume();
canvas.onclick = () => ui.open ? resume() : lock();
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && !ui.open) ui.show('pause'); });
addEventListener('resize', () => { view.camera.aspect = innerWidth / innerHeight; view.camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

const near = () => vehicles.find(v => v.pos.distanceTo(player.pos) < 3);
function interact() {
  if (driving) {
    if (Math.abs(driving.speed) > 3) return;
    const h = driving.heading, v = driving;
    const spot = [2, -2].map(s => new THREE.Vector3(v.pos.x + Math.cos(h) * s, 0, v.pos.z - Math.sin(h) * s)).find(p => !city.blocked(p.x, p.z, .35));
    if (!spot) return;
    v.speed = 0; v.root.rotation.z = 0; driving = null; move = { t: 0, from: player.pos.clone(), to: spot, state: 'exit' };
  } else {
    const v = near();
    if (v) move = { t: 0, from: player.pos.clone(), to: v.pos.clone().setY(v.seat), state: 'enter', v };
  }
}
function update(dt) {
  if (input.hit.has('Escape')) ui.show(ui.open ? null : 'pause');
  for (const [code, name] of [['KeyI', 'bag'], ['KeyM', 'map']])
    if (input.hit.has(code) && ui.open !== 'pause') ui.show(ui.open === name ? null : name, { ...state(), mission });
  if (ui.open) return;
  if (input.hit.has('KeyC') && !driving && !move) player.use(player.name === 'male' ? 'female' : 'male');
  if (input.hit.has('KeyE') && !move) interact();
  if (move) {
    move.t += dt * 2.5; player.pos.lerpVectors(move.from, move.to, Math.min(1, move.t));
    player.sync(); player.model.animate(move.state, dt);
    if (move.t >= 1) { if (move.v) { driving = move.v; view.yaw = driving.heading; } move = null; }
  } else if (driving) {
    if (input.hit.has('KeyR')) driving.reset();
    driving.drive(dt, input, city);
    player.pos.copy(driving.pos).setY(driving.seat); player.heading = driving.heading; player.sync(); player.model.animate('sit', dt);
  } else player.update(dt, input, view.yaw, city);
  const focus = state().focus;
  city.update(focus); task = mission.update(focus);
  player.model.root.visible = !view.first;
  view.update(dt, input, focus, player.heading, driving, city);
}
city.update(player.pos); ui.show('pause'); task = mission.update(player.pos);
view.update(0, input, player.pos, 0, null, city);
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  update(Math.min(clock.getDelta(), .05));
  const v = driving, n = !v && near();
  ui.hud(task, v ? Math.round(Math.abs(v.speed) * 3.6) : 0, v ? (Math.abs(v.speed) < 3 ? 'E: get out' : '') : n ? `E: ride the ${n.type}` : '');
  input.end(); renderer.render(scene, view.camera);
});
