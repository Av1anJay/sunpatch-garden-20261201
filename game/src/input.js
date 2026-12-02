// Keyboard and mouse input for Sunpatch Garden.
// WASD/arrows move the gardener; mouse aims; click uses the current tool.
// One-shot actions queued as flags, taken once per frame.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;
export const ACTION_SHOP = 8;
export const ACTION_NEXTDAY = 16;
export const ACTION_WATER_TOOL = 32;
export const ACTION_HARVEST_TOOL = 64;
export const ACTION_SEED_1 = 128;
export const ACTION_SEED_2 = 256;
export const ACTION_SEED_3 = 512;
export const ACTION_SEED_4 = 1024;
export const ACTION_SEED_5 = 2048;
export const ACTION_SEED_6 = 4096;

const UP = new Set(['ArrowUp', 'KeyW']);
const DOWN = new Set(['ArrowDown', 'KeyS']);
const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);

export function createInput(target) {
  const held = { up: false, down: false, left: false, right: false };
  const pointer = { x: 640, y: 360, down: false, seen: false, clicked: false };
  let actions = 0;

  window.addEventListener('keydown', (event) => {
    if (UP.has(event.code)) held.up = true;
    else if (DOWN.has(event.code)) held.down = true;
    else if (LEFT.has(event.code)) held.left = true;
    else if (RIGHT.has(event.code)) held.right = true;
    else if (event.code === 'Space' || event.code === 'Enter') { if (!event.repeat) actions |= ACTION_CONFIRM; }
    else if (event.code === 'KeyP' || event.code === 'Escape') { if (!event.repeat) actions |= ACTION_PAUSE; }
    else if (event.code === 'KeyM') { if (!event.repeat) actions |= ACTION_MUTE; }
    else if (event.code === 'KeyB') { if (!event.repeat) actions |= ACTION_SHOP; }
    else if (event.code === 'KeyN') { if (!event.repeat) actions |= ACTION_NEXTDAY; }
    else if (event.code === 'KeyQ') { if (!event.repeat) actions |= ACTION_WATER_TOOL; }
    else if (event.code === 'KeyE') { if (!event.repeat) actions |= ACTION_HARVEST_TOOL; }
    else if (event.code === 'Digit1') { if (!event.repeat) actions |= ACTION_SEED_1; }
    else if (event.code === 'Digit2') { if (!event.repeat) actions |= ACTION_SEED_2; }
    else if (event.code === 'Digit3') { if (!event.repeat) actions |= ACTION_SEED_3; }
    else if (event.code === 'Digit4') { if (!event.repeat) actions |= ACTION_SEED_4; }
    else if (event.code === 'Digit5') { if (!event.repeat) actions |= ACTION_SEED_5; }
    else if (event.code === 'Digit6') { if (!event.repeat) actions |= ACTION_SEED_6; }
    else return;
    event.preventDefault();
  });

  window.addEventListener('keyup', (event) => {
    if (UP.has(event.code)) held.up = false;
    else if (DOWN.has(event.code)) held.down = false;
    else if (LEFT.has(event.code)) held.left = false;
    else if (RIGHT.has(event.code)) held.right = false;
  });

  window.addEventListener('blur', () => {
    held.up = held.down = held.left = held.right = false;
    pointer.down = false;
  });

  target.addEventListener('pointermove', (event) => {
    pointer.x = event.clientX; pointer.y = event.clientY; pointer.seen = true;
  });
  target.addEventListener('pointerdown', (event) => {
    pointer.x = event.clientX; pointer.y = event.clientY;
    pointer.down = true; pointer.clicked = true; pointer.seen = true;
    actions |= ACTION_CONFIRM;
  });
  window.addEventListener('pointerup', () => { pointer.down = false; });

  return {
    moveVector() {
      let x = (held.right ? 1 : 0) - (held.left ? 1 : 0);
      let y = (held.down ? 1 : 0) - (held.up ? 1 : 0);
      if (x !== 0 && y !== 0) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
      return { x, y };
    },
    pointer() { return pointer; },
    takeClick() { const c = pointer.clicked; pointer.clicked = false; return c; },
    takeActions() { const a = actions; actions = 0; return a; },
  };
}
