/** Rules and physics: boat, wake, lanterns and weather. No drawing. */
import { C, centre, half } from "./config.js";
import { LEVELS, story } from "./levels.js";
import { held } from "./input.js";

export function createWorld(index, carried) {
  const level = LEVELS[index],
    length = C.BASE * level.secs;
  let seed = 97 + index * 131;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const scatter = (n, r) =>
    Array.from({ length: n }, (_, i) => {
      const y = -(260 + ((i + rand()) * (length - 300)) / n);
      return { x: centre(y) + (rand() - 0.5) * (half(y) * 2 - 30), y, r };
    });
  const first = LEVELS.slice(0, index).reduce((s, l) => s + l.count, 0);
  return {
    level,
    index,
    length,
    carried,
    time: 0,
    cam: -C.H,
    stamina: C.STAMINA,
    saved: 0,
    wind: 0,
    warning: 0,
    message: "",
    messageTime: 0,
    done: false,
    wake: [],
    nextWake: 0,
    boat: { x: centre(-60), y: -60, vx: 0, vy: -C.BASE, angle: 0 },
    rocks: scatter(Math.ceil(level.rocks / 2), 6),
    reeds: scatter(level.reeds, 11),
    bridges: Array.from(
      { length: level.bridges || 2 },
      (_, i) => (-(i + 1) * length) / ((level.bridges || 2) + 1),
    ),
    lanterns: Array.from({ length: level.count }, (_, i) => ({
      x: centre(-100) + ((i % 5) - 2) * 16,
      y: -100 - Math.floor(i / 5) * 18,
      vx: 0,
      vy: -C.BASE,
      flame: 100,
      dark: 0,
      state: "afloat",
      story: story(first + i),
    })),
  };
}

function keepInRiver(o, r) {
  const c = centre(o.y),
    h = half(o.y) - r;
  if (o.x < c - h) {
    o.x = c - h;
    o.vx = Math.abs(o.vx) * 0.3;
  }
  if (o.x > c + h) {
    o.x = c + h;
    o.vx = -Math.abs(o.vx) * 0.3;
  }
}

function hitRocks(o, rocks, r) {
  for (const k of rocks) {
    const dx = o.x - k.x,
      dy = o.y - k.y,
      d = Math.hypot(dx, dy) || 1;
    if (d < k.r + r) {
      o.x = k.x + (dx / d) * (k.r + r);
      o.y = k.y + (dy / d) * (k.r + r);
    }
  }
}

export function step(world, input, dt) {
  const { boat, level } = world;
  world.time += dt;
  world.messageTime -= dt;
  const end = -world.length - 170;
  world.cam = Math.max(end, world.cam - C.BASE * dt);
  world.stamina = Math.min(C.STAMINA, world.stamina + C.REGEN * dt);

  // Boat: drifts with the river, rows in any direction, B holds it against the current.
  const drift = held("calm") ? 0 : -C.BASE,
    grip = Math.min(1, C.GRIP * dt);
  boat.vx += (input.x * C.BOAT - boat.vx) * grip;
  boat.vy += (drift + input.y * C.BOAT - boat.vy) * grip;
  boat.x += boat.vx * dt;
  boat.y += boat.vy * dt;
  keepInRiver(boat, 8);
  hitRocks(boat, world.rocks, 9);
  boat.y = Math.max(world.cam + 40, Math.min(world.cam + C.H - 24, boat.y));

  // Turn the bow toward the steering direction the short way round; face downriver when idle.
  const aim = input.x || input.y ? Math.atan2(input.x, -input.y) : 0;
  const turn = Math.atan2(
    Math.sin(aim - boat.angle),
    Math.cos(aim - boat.angle),
  );
  boat.angle += turn * Math.min(1, 6 * dt);

  // The wake: rowing leaves moving water behind that carries lanterns.
  world.nextWake -= dt;
  if (world.nextWake <= 0 && (input.x || input.y)) {
    world.wake.push({
      x: boat.x,
      y: boat.y,
      vx: input.x * 28,
      vy: input.y * 28,
      life: 1.6,
    });
    world.nextWake = 0.12;
  }
  for (const w of world.wake) w.life -= dt;
  world.wake = world.wake.filter((w) => w.life > 0);

  const splash = input.pressed.has("paint") && world.stamina >= C.SPLASH;
  if (splash) {
    world.stamina -= C.SPLASH;
    world.wake.push({
      x: boat.x,
      y: boat.y,
      vx: 0,
      vy: 0,
      life: 0.6,
      ring: true,
    });
  }

  const phase = world.time % 7,
    side = Math.floor(world.time / 7) % 2 ? 1 : -1;
  world.warning = level.wind && phase > 3.5 && phase <= 4.5 ? side : 0;
  world.wind = level.wind && phase > 4.5 ? side : 0;

  const afloat = world.lanterns.filter((l) => l.state === "afloat");
  for (const l of afloat) {
    // Lanterns stray toward the nearer bank; those behind the boat are swept off fast.
    const behind = l.y > boat.y + 30;
    let wx = world.wind * C.GUST + (l.x >= centre(l.y) ? C.STRAY : -C.STRAY);
    let wy = behind ? C.SWEEP : -C.BASE;
    const near = world.wake.find(
      (w) => !w.ring && Math.hypot(l.x - w.x, l.y - w.y) < 18,
    );
    if (near) {
      wx += near.vx;
      wy += near.vy;
    }
    const slow = world.reeds.some((r) => Math.hypot(l.x - r.x, l.y - r.y) < r.r)
      ? 0.5
      : 1;
    l.vx += (wx * slow - l.vx) * grip;
    l.vy += (wy * slow - l.vy) * grip;

    // Hull pushes lanterns; a splash (A) throws them outward.
    const dx = l.x - boat.x,
      dy = l.y - boat.y,
      d = Math.hypot(dx, dy) || 1;
    if (splash && d < 45) {
      l.vx += (dx / d) * 45;
      l.vy += (dy / d) * 45;
    }
    if (d < 14) {
      l.x = boat.x + (dx / d) * 14;
      l.y = boat.y + (dy / d) * 14;
      l.vx += (dx / d) * 6;
      l.vy += (dy / d) * 6;
      if (l.flame <= 0 && world.stamina >= C.RELIGHT) {
        world.stamina -= C.RELIGHT;
        l.flame = 40;
      }
    }
    l.x += l.vx * dt;
    l.y += l.vy * dt;

    for (const o of afloat) {
      const ox = l.x - o.x,
        oy = l.y - o.y,
        gap = Math.hypot(ox, oy);
      if (o === l || !gap || gap >= C.SIZE * 2) continue;
      const push = (C.SIZE * 2 - gap) / 2 / gap;
      l.x += ox * push;
      l.y += oy * push;
      o.x -= ox * push;
      o.y -= oy * push;
      if (l.flame <= 0 && o.flame > 50) {
        o.flame -= 25;
        l.flame = 25;
      }
    }
    hitRocks(l, world.rocks, C.SIZE);
    keepInRiver(l, C.SIZE);
    if (Math.abs(l.x - centre(l.y)) > half(l.y) - 9) l.flame -= level.mud * dt; // wet banks snuff flames
    if (l.flame > 0) l.flame -= level.burn * dt; // light slowly fades in later levels
    if (world.cam > end) l.y = Math.max(world.cam + 16, l.y);

    if (l.flame > 0 && !world.bridges.some((y) => Math.abs(l.y - y) < 16)) {
      if (level.rain) l.flame -= C.RAIN * dt;
      if (world.wind) {
        const shields = afloat.filter(
          (o) =>
            o !== l &&
            Math.hypot(o.x - l.x, o.y - l.y) < 20 &&
            (o.x - l.x) * world.wind < -3,
        ).length;
        l.flame -= C.GUST_DRAIN * 0.5 ** Math.min(2, shields) * dt;
      }
    }
    l.flame = Math.max(0, l.flame);
    l.dark = l.flame > 0 ? 0 : l.dark + dt;

    if (l.y <= -world.length && l.flame > 0) {
      l.state = "home";
      l.homeAt = world.time;
      world.saved++;
      world.message = l.story;
      world.messageTime = 4;
    } else if (l.dark > level.dark || l.y > world.cam + C.H + 8)
      l.state = "ashore";
  }
  world.done = world.lanterns.every(
    (l) =>
      l.state === "ashore" || (l.state === "home" && world.time - l.homeAt > 3),
  );
}
