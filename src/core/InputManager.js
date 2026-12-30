export class InputManager {
  keys = new Set(); hit = new Set(); dx = 0; dy = 0; wheel = 0;
  constructor(el) {
    addEventListener('keydown', e => {
      if (e.code === 'Space') e.preventDefault();
      if (!e.repeat) this.hit.add(e.code);
      this.keys.add(e.code);
    });
    addEventListener('keyup', e => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
    addEventListener('mousemove', e => {
      if (document.pointerLockElement === el || e.buttons) { this.dx += e.movementX; this.dy += e.movementY; }
    });
    addEventListener('wheel', e => this.wheel += Math.sign(e.deltaY), { passive: true });
  }
  down(c) { return this.keys.has(c); }
  axis(pos, neg) { return this.down(pos) - this.down(neg); }
  end() { this.hit.clear(); this.dx = this.dy = this.wheel = 0; }
}
