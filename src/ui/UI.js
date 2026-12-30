import { SIZE, isTemple } from '../world/CityManager.js';
const $ = id => document.getElementById(id);
export class UI {
  open = 'pause';
  show(name, game) {
    this.open = name; const p = $('panel'); p.hidden = !name;
    if (name === 'pause') p.innerHTML = '<h2>Kathmandu Drive</h2><p>Click to play</p>';
    if (name === 'bag') p.innerHTML = `<h2>Bag</h2><p>Rs ${game.mission.money}</p><p>${game.mission.current[0]}</p><p>Deliveries done: ${game.mission.n}</p>`;
    if (name === 'map') { p.innerHTML = '<canvas id="map" width="600" height="600"></canvas>'; this.map(game); }
  }
  map({ focus, mission, vehicles }) {
    const c = $('map').getContext('2d'), at = (x, z) => [300 - (x - focus.x), 300 - (z - focus.z)];
    const dot = (x, z, color, r = 7) => { c.fillStyle = color; c.beginPath(); c.arc(...at(x, z), r, 0, 7); c.fill(); };
    c.fillStyle = '#9a8f78'; c.fillRect(0, 0, 600, 600);
    const ci = Math.floor(focus.x / SIZE), cj = Math.floor(focus.z / SIZE);
    for (let i = ci - 6; i <= ci + 6; i++) {
      c.fillStyle = '#3d3d42';
      c.fillRect(at(i * SIZE, 0)[0] - 6, 0, 12, 600); c.fillRect(0, at(0, (i - ci + cj) * SIZE)[1] - 6, 600, 12);
    }
    for (let i = ci - 6; i <= ci + 6; i++) for (let j = cj - 6; j <= cj + 6; j++)
      if (isTemple(i, j)) dot(i * SIZE + 30, j * SIZE + 30, '#7a2618', 10);
    for (const v of vehicles) dot(v.pos.x, v.pos.z, '#1f6f78');
    dot(mission.current[1], mission.current[2], '#ffc233', 10); dot(focus.x, focus.z, '#fff');
  }
  hud(task, speed, prompt) {
    $('task').textContent = task; $('speed').textContent = `${speed} km/h`;
    $('prompt').hidden = !prompt; $('prompt').textContent = prompt;
  }
}
