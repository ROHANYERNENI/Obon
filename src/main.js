/** Entry point: screen flow, fixed-step loop and scaling. */
import { C } from "./config.js";
import { LEVELS } from "./levels.js";
import { input, initInput, readMove } from "./input.js";
import { createWorld, step } from "./world.js";
import { createRenderer } from "./render.js";
import { createScreens, askName, GREETING } from "./screens.js";

const canvas = document.getElementById("game");
const renderer = createRenderer(canvas);
const screens = createScreens(renderer);
let mode = "title",
  back = "title",
  sel = 0,
  since = 0,
  page = 0,
  lastDir = 0,
  tapY = null;
let index = 0,
  carried = 0,
  memories = [],
  name = "",
  world = createWorld(0, 0);
try {
  name = localStorage.getItem("lantern-name") || "";
} catch {
  /* storage is optional */
}

canvas.addEventListener("pointerdown", (e) => {
  const r = canvas.getBoundingClientRect();
  tapY = ((e.clientY - r.top) * C.H) / r.height;
});

const go = (next) => {
  mode = next;
  sel = 0;
  since = 0;
};
const passed = () => world.saved >= world.level.need;
const stars = () =>
  world.saved === world.level.count
    ? 3
    : world.saved >= world.level.count * 0.8
      ? 2
      : passed()
        ? 1
        : 0;
const play = () => {
  world = createWorld(index, carried);
  go("play");
};

/** The list of choices on the current screen, if it has one. */
function menu() {
  if (mode === "title")
    return { y: 150, items: ["BEGIN", "How to play", "Credits"] };
  if (mode === "after" && !passed())
    return { y: 185, items: ["Retry", "Title"] };
  if (mode === "ending" && since > 4)
    return { y: 244, items: ["Play again", "Memories", "Credits"] };
}

function choose(item) {
  if (item === "BEGIN" || item === "Play again") {
    index = 0;
    carried = 0;
    memories = [];
    go("greet");
  } else if (item === "How to play") {
    back = "title";
    go("howto");
  } else if (item === "Credits") {
    back = mode;
    const s = since;
    go("credits");
    since = s;
  } else if (item === "Memories") {
    page = 0;
    go("memories");
  } else if (item === "Retry") play();
  else go("title");
}

function update(dt) {
  since += dt;
  readMove();
  const hit = (k) => input.pressed.has(k);
  const ok = hit("paint") || hit("start") || tapY !== null;
  const dir = input.y > 0.5 ? 1 : input.y < -0.5 ? -1 : 0;
  const m = menu();

  if (m) {
    if (dir && dir !== lastDir)
      sel = (sel + dir + m.items.length) % m.items.length;
    const tapped =
      tapY === null
        ? -1
        : m.items.findIndex((_, i) => Math.abs(tapY - (m.y + i * 16 - 3)) < 8);
    if (tapped >= 0) choose(m.items[tapped]);
    else if (hit("paint") || hit("start")) choose(m.items[sel]);
  } else if (mode === "greet") {
    if (ok) since = (Math.floor(since / 3) + 1) * 3;
    if (since >= GREETING.length * 3) {
      go("name");
      askName((written) => {
        name = written;
        try {
          localStorage.setItem("lantern-name", name);
        } catch {
          /* optional */
        }
        back = "intro";
        go("howto");
      });
    }
  } else if (mode === "howto" && ok) go(back);
  else if (mode === "credits" && ok) {
    const s = since;
    go(back);
    since = back === "ending" ? s + 4 : 0;
  } else if (mode === "intro" && ok) play();
  else if (mode === "pause") {
    if (hit("restart")) play();
    else if (ok) mode = "play";
  } else if (mode === "play") {
    if (hit("restart")) play();
    else if (hit("start")) go("pause");
    else {
      step(world, input, dt);
      if (world.done) {
        if (passed())
          memories.push(
            ...world.lanterns
              .filter((l) => l.state === "home")
              .map((l) => l.story),
          );
        go("after");
      }
    }
  } else if (mode === "after" && ok && since > 1) {
    carried += world.saved;
    if (index < LEVELS.length - 1) {
      index++;
      go("intro");
    } else go("ending");
  } else if (mode === "memories" && ok) {
    if ((page + 1) * 12 < memories.length) page++;
    else {
      go("ending");
      since = 4;
    }
  }
  lastDir = dir;
  tapY = null;
  input.pressed.clear();
}

function draw(t) {
  if (mode === "play") return renderer.draw(world, input, t);
  if (mode === "title") screens.title(t);
  else if (mode === "greet" || mode === "name")
    screens.greet(t, Math.min(GREETING.length - 1, Math.floor(since / 3)));
  else if (mode === "howto") screens.howto(t);
  else if (mode === "credits") screens.credits(t);
  else if (mode === "intro") screens.intro(t, index);
  else if (mode === "pause") screens.pause(t);
  else if (mode === "after") screens.after(t, world, passed(), stars());
  else if (mode === "ending") screens.ending(t, since, carried, name);
  else screens.memories(t, memories, page);
  const m = menu();
  if (m)
    screens.menu(m.items, m.y, sel, mode === "ending" ? "#3a2440" : undefined);
}

/** Scales by a whole number of device pixels to keep the pixel art sharp. */
function resize() {
  const dpr = devicePixelRatio || 1;
  const room = matchMedia("(pointer: coarse)").matches
    ? innerHeight - 250
    : innerHeight - 60;
  const k = Math.max(
    1,
    Math.floor(Math.min((innerWidth * dpr) / C.W, (room * dpr) / C.H)),
  );
  canvas.style.width = `${(C.W * k) / dpr}px`;
  canvas.style.height = `${(C.H * k) / dpr}px`;
}
addEventListener("resize", resize);
resize();
initInput(canvas);

let last = performance.now(),
  owed = 0;
function frame(now) {
  owed += Math.min(0.1, (now - last) / 1000);
  last = now;
  while (owed >= 1 / 60) {
    update(1 / 60);
    owed -= 1 / 60;
  }
  draw(now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
