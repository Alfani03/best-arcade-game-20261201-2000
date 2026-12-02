// Lumen Moth — keyboard + mouse + touch input, one job: answer in the same frame.
export function createInput(canvas) {
  const keys = new Set();
  const state = {
    left: false, right: false, up: false, down: false,
    firing: false, mouseX: null, mouseY: null, mouseDown: false,
    pressedKeys: new Set(),
  };
  function sync() {
    state.left = keys.has('ArrowLeft') || keys.has('a') || keys.has('A');
    state.right = keys.has('ArrowRight') || keys.has('d') || keys.has('D');
    state.up = keys.has('ArrowUp') || keys.has('w') || keys.has('W');
    state.down = keys.has('ArrowDown') || keys.has('s') || keys.has('S');
    state.firing = keys.has(' ') || state.mouseDown;
  }
  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
    if (!e.repeat) state.pressedKeys.add(e.key.toLowerCase());
    keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    if (e.key === ' ') keys.add(' ');
    sync();
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    if (e.key === ' ') keys.delete(' ');
    sync();
  });
  function pointFromEvent(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height),
    };
  }
  canvas.addEventListener('pointermove', (e) => {
    const p = pointFromEvent(e);
    state.mouseX = p.x; state.mouseY = p.y;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const p = pointFromEvent(e);
    state.mouseX = p.x; state.mouseY = p.y; state.mouseDown = true; sync();
  });
  window.addEventListener('pointerup', () => { state.mouseDown = false; sync(); });
  return {
    state,
    consumeKey(k) {
      const hit = state.pressedKeys.has(k);
      if (hit) state.pressedKeys.delete(k);
      return hit;
    },
    clearPressed() { state.pressedKeys.clear(); },
  };
}
