// PERIAPSIS — keyboard input. Edge-triggered actions (burn/hold/scan/land/
// jettison/confirm) fire once per press; thrust and steer are held states.
export class Input {
  constructor() {
    this.thrust = 0;
    this.steer = 0;
    this.pressed = new Set();
    this.down = new Set();
    this.onKey = (e) => {
      if (e.repeat) return;
      this.pressed.add(e.code);
      this.down.add(e.code);
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    };
    this.onUp = (e) => this.down.delete(e.code);
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('keyup', this.onUp);
  }

  // Call once per frame: folds held keys into thrust/steer, returns edge actions.
  poll() {
    const d = this.down;
    this.thrust = (d.has('KeyW') || d.has('ArrowUp') ? 1 : 0) - (d.has('KeyS') || d.has('ArrowDown') ? 1 : 0);
    this.steer = (d.has('KeyD') || d.has('ArrowRight') ? 1 : 0) - (d.has('KeyA') || d.has('ArrowLeft') ? 1 : 0);
    const p = this.pressed;
    const actions = {
      burn: p.has('Digit1') || p.has('Numpad1'),
      hold: p.has('Digit2') || p.has('Numpad2'),
      scan: p.has('KeyE'),
      land: p.has('KeyL'),
      jettison: p.has('KeyJ'),
      confirm: p.has('Enter') || p.has('Space'),
      chart: p.has('KeyC') || p.has('Tab'),
      back: p.has('Escape'),
    };
    this.pressed.clear();
    return actions;
  }
}
