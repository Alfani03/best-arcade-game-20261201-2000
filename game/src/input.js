// Keyboard + mouse input. Arrows/WASD move, Space or click shoots,
// Shift dashes, P pauses, R restarts, M mutes. Actions are edge-triggered
// bits the loop takes once per frame, so a held key never double-fires.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_DASH = 4;
export const ACTION_RESTART = 8;
export const ACTION_MUTE = 16;

const MOVE_KEYS = {
  ArrowLeft: [-1, 0], KeyA: [-1, 0],
  ArrowRight: [1, 0], KeyD: [1, 0],
  ArrowUp: [0, -1], KeyW: [0, -1],
  ArrowDown: [0, 1], KeyS: [0, 1],
};

export function createInput(canvas) {
  const keys = new Set();
  const mouse = { x: 0, y: 0, down: false, seen: false };
  let queued = 0;

  function press(action) {
    queued |= action;
  }

  function onKeyDown(event) {
    if (MOVE_KEYS[event.code] || event.code === 'Space') event.preventDefault();
    if (event.repeat) return;
    keys.add(event.code);
    if (event.code === 'Space' || event.code === 'Enter') press(ACTION_CONFIRM);
    if (event.code === 'KeyP' || event.code === 'Escape') press(ACTION_PAUSE);
    if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') press(ACTION_DASH);
    if (event.code === 'KeyR') press(ACTION_RESTART);
    if (event.code === 'KeyM') press(ACTION_MUTE);
  }

  function onKeyUp(event) {
    keys.delete(event.code);
  }

  function point(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = event.clientX - rect.left;
    mouse.y = event.clientY - rect.top;
    mouse.seen = true;
  }

  function onMouseMove(event) {
    point(event);
  }

  function onMouseDown(event) {
    point(event);
    mouse.down = true;
    press(ACTION_CONFIRM);
  }

  function onMouseUp() {
    mouse.down = false;
  }

  function onBlur() {
    keys.clear();
    mouse.down = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  window.addEventListener('blur', onBlur);

  return {
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
    moveVector() {
      let x = 0;
      let y = 0;
      for (const code of keys) {
        const dir = MOVE_KEYS[code];
        if (dir) {
          x += dir[0];
          y += dir[1];
        }
      }
      if (x !== 0 && y !== 0) {
        const len = Math.hypot(x, y);
        x /= len;
        y /= len;
      }
      return { x, y, keys: x !== 0 || y !== 0 };
    },
    firing() {
      return keys.has('Space') || mouse.down;
    },
    mouseTarget() {
      return mouse.seen ? { x: mouse.x, y: mouse.y } : null;
    },
  };
}
