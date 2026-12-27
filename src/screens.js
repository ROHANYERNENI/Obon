/** Every screen outside gameplay: title, greeting, help, level cards, ending. */
import { C } from "./config.js";
import { LEVELS } from "./levels.js";

export const GREETING = [
  "Tonight is the last night of Obon.",
  "Your ancestors came home to visit.",
  "Now the river will carry them back.",
  "Light their way.",
];
const DANGERS = [
  "Keep lanterns off the banks.",
  "Rocks and reeds crowd the river.",
  "Huddled lanterns block gusts.",
  "Rain falls. Bridges give shelter.",
  "Everything, all the way to the sea.",
];
const torii = Object.assign(new Image(), { src: "assets/game/torii.png" });

export function createScreens({ g, box, glow, lantern }) {
  const text = (s, y, color = "#f6e7c1", size = 9, x = C.W / 2) => {
    g.font = `bold ${size}px monospace`;
    g.textAlign = "center";
    g.fillStyle = color;
    g.fillText(s, x, y);
  };
  function night(t, lanterns) {
    box("#0b0a18", 0, 0, C.W, C.H);
    for (let i = 0; i < 40; i++)
      box("#8a90c0", (i * 97) % C.W, (i * 37) % 130, 1, 1);
    glow(196, 34, 28, "190,210,255");
    box("#e8ecff", 190, 28, 12, 12);
    box("#0b0a18", 195, 26, 9, 10);
    box("#12274d", 0, 205, C.W, 115);
    for (let i = 0; i < 24; i++)
      box("#3d6a9a", (i * 53 + t * 8) % C.W, 212 + ((i * 31) % 104), 9, 1);
    for (let i = 0; i < lanterns; i++)
      lantern(
        20 + ((i * 47) % 200),
        C.H + 10 - ((t * 9 + i * 41) % 125),
        100,
        t,
      );
  }
  const menu = (items, y, sel, color = "#f6e7c1") =>
    items.forEach((s, i) =>
      text(
        i === sel ? `[ ${s} ]` : s,
        y + i * 16,
        i === sel ? "#d9604c" : color,
        10,
      ),
    );

  return {
    menu,
    title(t) {
      night(t, 5);
      if (torii.naturalWidth) {
        g.globalAlpha = 0.35;
        g.drawImage(torii, 65, 108);
        g.globalAlpha = 1;
      }
      text("THE LAST LANTERN", 72, "#f2a24a", 18);
      text("灯籠流し", 94, "#f6e7c1", 12);
    },
    greet(t, line) {
      night(t, 3);
      text(GREETING[line], 130);
      text("A or Space to continue", 190, "#8a90c0", 8);
    },
    howto(t) {
      night(t, 0);
      text("HOW TO PLAY", 36, "#f2a24a", 14);
      for (const [x, y, w] of [
        [36, 76, 8],
        [32, 80, 16],
        [34, 88, 12],
      ])
        box("#c08a52", x, y, w, 10);
      text("Row with arrows or D-pad.", 90, "#f6e7c1", 8, 142);
      box("#2a5138", 24, 130, 14, 34);
      lantern(48, 148, 100, t);
      text("Keep lanterns off the banks.", 150, "#f6e7c1", 8, 142);
      lantern(40, 208, 0, t);
      text("Touch a dark one to relight it.", 210, "#f6e7c1", 8, 142);
      text("Space / A splashes. Shift / B holds.", 250, "#8a90c0", 8);
      text("Press A to continue", 290, "#8a90c0", 8);
    },
    credits(t) {
      night(t, 3);
      text("CREDITS", 50, "#f2a24a", 14);
      [
        "Game by Rohan",
        "Boat: Pixel Boats by MinZinn",
        "Houses: FL Houses Demo",
        "Props: JapanProps",
        "Villagers: Tiny RPG Character Pack",
        "Press A to go back",
      ].forEach((s, i) => text(s, 82 + i * 18));
    },
    intro(t, index) {
      const level = LEVELS[index];
      night(t, 3);
      text(`LEVEL ${index + 1}`, 80, "#8a90c0", 10);
      text(level.name, 102, "#f2a24a", 16);
      text(`Bring ${level.need} of ${level.count} home.`, 132);
      text(DANGERS[index], 150);
      text("Press A to start", 190, "#8a90c0", 8);
    },
    pause(t) {
      night(t, 3);
      text("Paused", 100, "#f2a24a", 16);
      text("A to resume, R to restart level", 130);
    },
    after(t, world, passed, stars) {
      night(t, 2);
      text(
        passed ? "Safe passage" : "Some lights are still waiting.",
        60,
        "#f2a24a",
        passed ? 16 : 11,
      );
      text(`${world.saved} of ${world.level.count} lanterns home`, 90);
      text("★".repeat(stars) + "☆".repeat(3 - stars), 115, "#ffcf70", 18);
      world.lanterns
        .filter((l) => l.state === "home")
        .slice(0, 2)
        .forEach((l, i) => text(l.story, 145 + i * 16, "#bfe6ee", 8));
      if (passed) text("Press A to continue", 190, "#8a90c0", 8);
    },
    ending(t, since, total, name) {
      const k = Math.min(1, since / 4),
        mix = (a, b) => Math.round(a + (b - a) * k);
      box(
        `rgb(${mix(18, 255)},${mix(39, 252)},${mix(77, 238)})`,
        0,
        0,
        C.W,
        C.H,
      );
      glow(C.W / 2, 0, 200, "255,250,220");
      for (let i = 0; i < Math.min(40, total); i++)
        lantern(
          14 + ((i * 67) % 214),
          C.H - ((since * 22 + i * 29) % 360),
          100,
          t,
        );
      box("#fff8e8dd", 12, 78, 216, 136);
      const ink = "#3a2440";
      text(`${total} spirits are home`, 105, ink, 13);
      text("また来年", 130, "#a34a3a", 14);
      text("See you next year.", 150, ink, 10);
      if (name) {
        lantern(C.W / 2, 178, 100, t);
        text(name, 203, ink, 9);
      }
      box("#fff8e8dd", 60, 232, 120, 54);
    },
    memories(t, list, page) {
      night(t, 0);
      text("MEMORIES", 36, "#f2a24a", 14);
      list
        .slice(page * 12, page * 12 + 12)
        .forEach((s, i) => text(s, 66 + i * 18, "#f6e7c1", 8));
      text(`Page ${page + 1}. Press A.`, 300, "#8a90c0", 8);
    },
  };
}

/** A real text field for the name lantern, so phone keyboards work. */
export function askName(done) {
  const form = document.createElement("div");
  form.style.cssText =
    "position:fixed;inset:30% 0 auto;margin:auto;width:220px;padding:16px;background:#1b1830;text-align:center;user-select:text;-webkit-user-select:text";
  form.innerHTML =
    'Write a name on a lantern.<br><input maxlength="16" style="margin:10px 0;width:90%;font-size:16px;user-select:text;-webkit-user-select:text"><br><button>Write</button> <button>Skip</button>';
  const [write, skip] = form.querySelectorAll("button");
  const finish = (name) => {
    form.remove();
    done(name);
  };
  write.onclick = () => finish(form.querySelector("input").value.trim());
  skip.onclick = () => finish("");
  form.addEventListener("keydown", (e) => e.stopPropagation()); // stop game keys eating letters
  document.body.append(form);
}
