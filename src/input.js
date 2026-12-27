/** Keyboard and touch buttons become one input state. */
export const input = { x: 0, y: 0, pressed: new Set() };
const keys = new Set();
let pad = { x: 0, y: 0 };
const MAP = {
  arrowleft: "left",
  a: "left",
  arrowright: "right",
  d: "right",
  arrowup: "up",
  w: "up",
  arrowdown: "down",
  s: "down",
  " ": "paint",
  shift: "calm",
  escape: "start",
  r: "restart",
};
const press = (k) => {
  keys.add(k);
  input.pressed.add(k);
};
export const held = (k) => keys.has(k);

export function initInput(canvas) {
  canvas.addEventListener("pointerdown", () => input.pressed.add("mouse"));
  addEventListener("keydown", (e) => {
    const k = MAP[e.key.toLowerCase()];
    if (k) {
      e.preventDefault();
      if (!e.repeat) press(k);
    }
  });
  addEventListener("keyup", (e) => keys.delete(MAP[e.key.toLowerCase()]));
  addEventListener("blur", () => {
    keys.clear();
    pad = { x: 0, y: 0 };
  });
  for (const b of document.querySelectorAll("[data-k]")) {
    b.addEventListener("pointerdown", () => press(b.dataset.k));
    for (const t of ["pointerup", "pointercancel", "pointerleave"])
      b.addEventListener(t, () => keys.delete(b.dataset.k));
  }
  const dpad = document.getElementById("dpad"); // 8 directions, thumb can slide
  const steer = (e) => {
    const r = dpad.getBoundingClientRect();
    const a =
      (Math.round(
        Math.atan2(
          e.clientY - r.top - r.height / 2,
          e.clientX - r.left - r.width / 2,
        ) /
          (Math.PI / 4),
      ) *
        Math.PI) /
      4;
    pad = { x: Math.cos(a), y: Math.sin(a) };
  };
  dpad.addEventListener("pointerdown", (e) => {
    dpad.setPointerCapture(e.pointerId);
    steer(e);
  });
  dpad.addEventListener("pointermove", (e) => {
    if (dpad.hasPointerCapture(e.pointerId)) steer(e);
  });
  for (const t of ["pointerup", "pointercancel"])
    dpad.addEventListener(t, () => {
      pad = { x: 0, y: 0 };
    });
}

/** Sets the steering direction for this step (length 0 to 1). */
export function readMove() {
  const x = pad.x + held("right") - held("left"),
    y = pad.y + held("down") - held("up");
  const n = Math.max(1, Math.hypot(x, y));
  input.x = x / n;
  input.y = y / n;
}
