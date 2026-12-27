/** Night-time pixel drawing: city banks, water, boat and lanterns. */
import { C, centre, half } from "./config.js";

const DISTRICTS = [
  {
    name: "Willow Village",
    ground: "#14251f",
    roof: "#5a4332",
    wall: "#2e2620",
    trees: 0.55,
  },
  {
    name: "Old Town",
    ground: "#1c1a2b",
    roof: "#3d4a6b",
    wall: "#4a3b34",
    trees: 0.2,
  },
  {
    name: "Temple Quarter",
    ground: "#1a2224",
    roof: "#7a2f35",
    wall: "#54463a",
    trees: 0.45,
  },
  {
    name: "Harbour City",
    ground: "#181a26",
    roof: "#4b5266",
    wall: "#2b3048",
    trees: 0.08,
  },
];
const districtAt = (w, y) =>
  DISTRICTS[(w.index + Math.floor(Math.max(0, -y) / 600)) % 4];
const hash = (n) => Math.abs(Math.sin(n * 91.7) * 43758.5) % 1;

// Boat sheet: 7 columns of 64 px frames, 48 headings clockwise from "bow up".
const FRAME = 64,
  COLUMNS = 7,
  HEADINGS = 48;
const load = (name) =>
  Object.assign(new Image(), { src: `assets/game/${name}.png` });
const HOUSES = [1, 2, 3, 4, 5, 6].map((i) => load(`h${i}`));
const [TORII, SHRINE, BANNERS, VILLAGER] = [
  "torii",
  "shrine",
  "banners",
  "villager",
].map(load);
const boatImage = new Image();
boatImage.src = "assets/boat.png";

export function createRenderer(canvas) {
  const g = canvas.getContext("2d");
  const box = (c, x, y, w, h) => {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const text = (s, y, c = "#f6e7c1", size = 8) => {
    g.font = `bold ${size}px monospace`;
    g.textAlign = "center";
    g.fillStyle = c;
    g.fillText(s, C.W / 2, y);
  };
  const glow = (x, y, r, rgb) => {
    g.globalCompositeOperation = "lighter";
    for (const k of [1, 0.65, 0.35]) {
      g.fillStyle = `rgba(${rgb},.07)`;
      g.beginPath();
      g.arc(x, y, r * k, 0, 7);
      g.fill();
    }
    g.globalCompositeOperation = "source-over";
  };

  /** Draws a house sprite beside the bank; side is -1 (left) or 1 (right). */
  function house(edge, y, side, n) {
    const art = HOUSES[Math.floor(hash(n + 3) * HOUSES.length)];
    if (!art.naturalWidth) return;
    const x = Math.round(side < 0 ? edge - art.width - 7 : edge + 7);
    g.drawImage(art, x, Math.round(y));
    glow(x + 25, y + art.height - 16, 20, "255,180,80");
  }

  /** A villager on the bank, using the six idle frames (100 px apart). */
  function person(x, y, n, t) {
    if (!VILLAGER.naturalWidth) return;
    const frame = (Math.floor(t * 6) + Math.abs(n)) % 6;
    g.drawImage(
      VILLAGER,
      frame * 100 + 39,
      36,
      22,
      26,
      Math.round(x - 11),
      Math.round(y - 13),
      22,
      26,
    );
  }

  function tree(x, y) {
    box("#0005", x - 8, y + 7, 18, 5);
    box("#4a3328", x - 1, y, 3, 10);
    for (const [c, dx, dy, w, h] of [
      ["#0f2f28", -11, -9, 22, 12],
      ["#1d4a38", -8, -14, 17, 11],
      ["#31704a", -5, -16, 10, 7],
      ["#5a9a5e", -3, -15, 4, 2],
    ])
      box(c, x + dx, y + dy, w, h);
  }

  function scenery(world, t) {
    const cam = world.cam;
    for (let sy = -(((cam % 4) + 4) % 4); sy < C.H; sy += 4) {
      const y = cam + sy,
        c = centre(y),
        h = half(y),
        d = districtAt(world, y),
        row = Math.round(y / 4);
      box(d.ground, 0, sy, C.W, 4);
      for (let x = 0; x < C.W; x += 6) {
        // grass tufts
        const v = hash(row * 31 + x);
        if (v > 0.72)
          box(
            v > 0.93 ? "#4f8a55" : "#2a5138",
            x + ((v * 40) % 4),
            sy,
            1,
            v > 0.85 ? 4 : 2,
          );
        if (v < 0.008) box("#e9b7c9", x, sy, 2, 2);
      }
      box("#2c5570", c - h, sy, h * 2, 4); // shallow edge, then deeper water
      box("#1b3a63", c - h + 7, sy, h * 2 - 14, 4);
      box("#12274d", c - h * 0.5, sy, h, 4);
      for (let i = 0; i < 2; i++) {
        const v = hash(row * 7 + i);
        if (v > 0.55)
          box(
            v > 0.93 ? "#cfefff" : "#3d6a9a",
            c -
              h +
              8 +
              hash(row + i * 99) * (h * 2 - 24) +
              Math.sin(t * 2 + row) * 3,
            sy,
            3 + v * 7,
            1,
          );
      }
      for (const side of [-1, 1]) {
        const e = c + side * h;
        box(row % 2 ? "#6d718c" : "#4c5069", e - (side < 0 ? 5 : 0), sy, 5, 4);
        box(
          "#bfe6ee55",
          e + (side < 0 ? 0 : -2) - side * (Math.sin(t * 3 + row) > 0 ? 1 : 0),
          sy,
          2,
          2,
        );
      }
    }
    for (let k = Math.floor(cam / 84) - 1; k * 84 < cam + C.H; k++) {
      const y = k * 84,
        sy = y - cam,
        d = districtAt(world, y);
      if (y < -world.length) continue;
      for (const side of [-1, 1]) {
        const n = k * 2 + side,
          edge = centre(y + 40) + side * half(y + 40);
        if (hash(n) < d.trees) {
          tree(edge + side * 20, sy + 28);
          tree(edge + side * 36, sy + 60);
        } else house(edge, sy, side, n);
        if (hash(n + 9) > 0.6) person(edge + side * 9, sy + 76, n, t);
        else if (hash(n + 17) > 0.7 && SHRINE.naturalWidth)
          g.drawImage(
            SHRINE,
            Math.round(edge + side * 30 - 25),
            Math.round(sy + 54),
          );
        else if (hash(n + 23) > 0.75 && BANNERS.naturalWidth)
          g.drawImage(
            BANNERS,
            Math.round(edge + side * 36 - 32),
            Math.round(sy + 20),
          );
      }
    }
  }

  function lantern(x, y, flame, t) {
    const bob = Math.round(Math.sin(t * 3 + x / 9)),
      b = y + bob,
      lit = flame > 0;
    if (lit) {
      glow(x, y, 10 + flame / 7, "255,170,70");
      for (let i = 0; i < 3; i++)
        box(
          "#ffb45a66",
          x - 3 + Math.sin(t * 4 + i) * 2,
          y + 9 + i * 3,
          7 - i,
          1,
        );
    }
    box("#3b2418", x - 7, b + 4, 15, 3);
    box("#7a5234", x - 6, b + 4, 13, 1);
    box(lit ? "#e8702f" : "#55536a", x - 5, b - 8, 11, 12);
    box(lit ? "#ffb347" : "#6d6a7c", x - 4, b - 7, 9, 10);
    if (lit) box("#fff1a8", x - 2, b - 5 - (Math.floor(t * 8 + x) & 1), 5, 7);
    for (const dx of [-5, 0, 5]) box("#5a2a22", x + dx, b - 8, 1, 12);
    box("#2a1714", x - 6, b - 10, 13, 2);
    box("#2a1714", x - 3, b - 12, 7, 2);
  }

  function boat(x, y, angle) {
    const i =
      ((Math.round((angle / (Math.PI * 2)) * HEADINGS) % HEADINGS) + HEADINGS) %
      HEADINGS;
    glow(x, y, 24, "255,200,110");
    g.imageSmoothingEnabled = false;
    g.drawImage(
      boatImage,
      (i % COLUMNS) * FRAME,
      Math.floor(i / COLUMNS) * FRAME,
      FRAME,
      FRAME,
      Math.round(x - FRAME / 2),
      Math.round(y - FRAME / 2),
      FRAME,
      FRAME,
    );
  }

  return {
    g,
    box,
    glow,
    lantern,
    draw(world, input, t) {
      scenery(world, t);
      const cam = world.cam;
      for (const w of world.wake) {
        if (w.ring) {
          g.strokeStyle = "#bfe6ee";
          g.beginPath();
          g.arc(w.x, w.y - cam, (0.6 - w.life) * 75, 0, 7);
          g.stroke();
        } else box("#8fc3d866", w.x - 4 * w.life, w.y - cam, 8 * w.life, 1);
      }
      for (const r of world.reeds)
        for (let i = -9; i <= 9; i += 4)
          box(
            "#4f7d4a",
            r.x + i + (world.warning || world.wind) * 2,
            r.y - cam - 5 + (i & 3),
            1,
            11,
          );
      for (const r of world.rocks) {
        box("#3d3a55", r.x - 6, r.y - cam - 4, 12, 10);
        box("#77728e", r.x - 4, r.y - cam - 6, 8, 5);
      }
      for (const l of world.lanterns)
        if (l.state === "afloat") lantern(l.x, l.y - cam, l.flame, t);
      boat(world.boat.x, world.boat.y - cam, world.boat.angle);
      for (const y of world.bridges) {
        const sy = y - cam,
          c = centre(y),
          w = half(y) + 12;
        g.globalAlpha = 0.82;
        for (let x = -w; x < w; x += 5)
          box(
            (x / 5) & 1 ? "#8c3b33" : "#a34a3a",
            c + x,
            sy - 12 - 7 * Math.cos(((x / w) * Math.PI) / 2),
            5,
            24,
          );
        g.globalAlpha = 1;
        for (let x = -w; x <= w; x += 14)
          for (const edge of [-14, 12]) {
            const py = sy + edge - 7 * Math.cos(((x / w) * Math.PI) / 2);
            box("#d9604c", c + x - 1, py - 5, 3, 8);
            box("#ffcf70", c + x - 1, py - 7, 3, 2);
          }
      }
      const sea = -world.length - cam; // the ocean, brightening into heaven
      if (sea > 0) {
        for (let sy = 0; sy < sea; sy += 4) {
          const k = Math.min(1, (sea - sy) / 170),
            mix = (a, b) => Math.round(a + (b - a) * k);
          box(
            `rgb(${mix(27, 255)},${mix(58, 253)},${mix(99, 240)})`,
            0,
            sy,
            C.W,
            4,
          );
          if (hash(sy) > 0.4)
            box("#ffffff88", (hash(sy + 1) * C.W + t * 6) % C.W, sy, 10, 1);
        }
        for (let i = -3; i <= 3; i++)
          for (let sy = 0; sy < sea - 30; sy += 6)
            box("#ffffff22", C.W / 2 + i * (8 + sy * 0.25), sy, 5, 6);
        glow(C.W / 2, sea - 170, 130, "255,250,220");
      }
      for (const l of world.lanterns)
        if (l.state === "home") {
          const age = world.time - l.homeAt; // rising into the light
          if (age < 3) {
            g.globalAlpha = 1 - age / 3;
            lantern(l.x, l.y - cam - age * 30, 100, t);
            g.globalAlpha = 1;
          }
        }
      const gateY = -world.length + 70 - cam;
      if (TORII.naturalWidth && gateY > -150 && gateY < C.H + 20) {
        const w = half(-world.length + 70) * 2 + 80,
          hgt = TORII.height * 1.5;
        g.globalAlpha = 0.85;
        g.drawImage(
          TORII,
          Math.round(centre(-world.length + 70) - w / 2),
          Math.round(gateY - hgt),
          Math.round(w),
          Math.round(hgt),
        );
        g.globalAlpha = 1;
      }
      if (world.level.rain)
        for (let i = 0; i < 70; i++)
          box(
            "#8fb4d988",
            (i * 53 + t * 60 * world.wind + 9999 * C.W) % C.W,
            (i * 97 + t * 240) % C.H,
            1,
            5,
          );
      for (let i = 0; i < 12; i++)
        box(
          "#d8ff8a",
          (i * 67 + Math.sin(t + i) * 12) % C.W,
          (i * 89 - cam) % C.H,
          1,
          1,
        );

      box("#0b0a18cc", 0, 0, C.W, 24);
      text(`${world.level.name}   home ${world.saved}/${world.level.need}`, 10);
      text(districtAt(world, world.boat.y).name, 20, "#9fb4d9");
      box("#3a3458", 70, C.H - 6, 100, 3);
      box("#9fd6e8", 70, C.H - 6, world.stamina, 3);
      const gust = world.warning || world.wind;
      if (gust) text(gust > 0 ? "wind ▶▶" : "◀◀ wind", 34, "#fff1a8");
      if (world.messageTime > 0) {
        box("#0b0a18cc", 0, C.H - 22, C.W, 13);
        text(world.message, C.H - 13);
      }
    },
  };
}
