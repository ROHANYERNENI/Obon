# Obon

A 2D pixel art river game about the last night of Obon. You row a small boat and guide paper lanterns past city banks, rocks and bridges to the sea, so ancestral spirits can return to their world.

**Play it here:** `https://theobon.vercel.app`

## Contents

- [Overview](#overview)
- [Festival and concept](#festival-and-concept)
- [Gameplay](#gameplay)
- [Controls](#controls)
- [Screenshots](#screenshots)
- [Technology](#technology)
- [Architecture](#architecture)
- [Setup](#setup)
- [Credits](#credits)
- [License](#license)

## Overview

You never pick up or drag a lantern. You move them with your boat’s hull, its wake and the splash of your oars. If you do nothing, the lanterns stray to the banks and go dark.

**Objectives of the project**

- Turn a festival of remembrance into a calm but demanding game.
- Make indirect steering the core skill.
- Run in any modern browser, on laptop and phone, with no installation.

## Festival and concept

Obon is a Japanese festival when families welcome the spirits of their ancestors home. In many places it ends with **tōrō nagashi**: floating paper lanterns on water to send the spirits back.

This game is a stylised take on that send-off. The lantern memories are fictional. Each one that reaches the sea reveals a short line about the person it carries.

## Gameplay

### Features

- Five levels on a vertical, winding river that flows toward the ocean
- Four districts: Willow Village, Old Town, Temple Quarter and Harbour City
- Boat rowing in all directions, with a wake that carries lanterns
- Flame, wind, rain, bridge shelter and relighting
- A torii gate before the sea and an ending where lanterns rise into light
- A memories page that collects the stories you delivered

### Rules

| Situation                     | What happens                                          |
| ----------------------------- | ----------------------------------------------------- |
| Lantern touches a wet bank    | Its flame drains                                      |
| Lantern falls behind the boat | It is swept off the screen                            |
| Boat touches a dark lantern   | It relights for 20 stamina                            |
| Lit lantern bumps a dark one  | It shares some of its flame                           |
| Wind gust                     | Drains flame; neighbouring lanterns upwind give cover |
| Rain                          | Slowly drains flame, except under bridges             |
| Reeds                         | Slow lanterns down                                    |
| Later levels                  | Flames also fade on their own                         |

A splash pushes nearby lanterns outward and costs 30 stamina. Stamina refills over time.

### Levels

| #   | Name        | Lanterns | Needed | River length (seconds) | New challenge   |
| --- | ----------- | -------- | ------ | ---------------------- | --------------- |
| 1   | First Water | 5        | 3      | 60                     | Banks           |
| 2   | The Narrows | 8        | 5      | 90                     | Rocks and reeds |
| 3   | Paddy Wind  | 12       | 7      | 120                    | Wind            |
| 4   | Old Bridge  | 15       | 9      | 120                    | Rain            |
| 5   | River Mouth | 20       | 10     | 180                    | All combined    |

You earn 1 star for passing, 2 for saving at least 80% and 3 for saving every lantern.

## Controls

| Action                   | Laptop                      | Phone               |
| ------------------------ | --------------------------- | ------------------- |
| Row                      | Arrow keys or WASD          | D-pad               |
| Splash                   | Space                       | A                   |
| Hold against the current | Shift                       | B                   |
| Pause                    | Esc                         | START               |
| Restart level            | R                           | SELECT              |
| Menus                    | Up/down and Space, or click | D-pad and A, or tap |

Phones show a handheld console layout with a 4:3 screen. Hold the phone upright.

## Screenshots

| Title             | Gameplay                                   |
| ----------------- | ------------------------------------------ |
| ![Title screen]((https://github.com/ROHANYERNENI/Obon/blob/ca6e52fb2d0086b89dd8622bd45c711b0aa5cd26/pictures/Screenshot%202026-12-27%20at%207.21.02%E2%80%AFPM.png)) | ![Gameplay](https://github.com/ROHANYERNENI/Obon/blob/ca6e52fb2d0086b89dd8622bd45c711b0aa5cd26/pictures/Screenshot%202026-12-27%20at%207.23.06%E2%80%AFPM.png) |

| Phone layout                                | Ending                                 |
| ------------------------------------------- | -------------------------------------- |
| ![Phone layout]([docs/screenshots/phone.png](https://github.com/ROHANYERNENI/Obon/blob/5b8c9526ded3c3d3c3ed38fd29e8af96d1d82b64/pictures/WhatsApp%20Image%202026-12-27%20at%2019.37.19.jpeg)) | ![Ending]((https://github.com/ROHANYERNENI/Obon/blob/ca6e52fb2d0086b89dd8622bd45c711b0aa5cd26/pictures/Pasted%202026-12-27%20at%207.41.00%20PM.tiff)) |

## Technology

- HTML5 Canvas for drawing
- CSS for the laptop and handheld layouts
- JavaScript ES modules, with no libraries or build step
- GitHub for version control

## Architecture

```text
input.js  ->  world.js  ->  render.js
(keys,        (rules and    (game
 touch)        physics)      drawing)

main.js runs the loop and screen flow. screens.js draws menus.
```

- The simulation runs at a fixed 60 steps per second, so speed matches across devices.
- Rocks and reeds come from a seeded generator, so each level has the same layout every time.
- Game rules live apart from drawing code.

### Project structure

```text
.
├── index.html
├── css/style.css
├── src/
│   ├── main.js      # loop, screen flow, scaling
│   ├── config.js    # tuning values and river shape
│   ├── levels.js    # level data and stories
│   ├── input.js     # keyboard and touch controls
│   ├── world.js     # rules and physics
│   ├── render.js    # river, city, boat, lanterns
│   └── screens.js   # title, menus, ending
├── assets/
│   ├── boat.png     # boat sprite sheet
│   └── game/        # cropped house, prop and villager sprites
├── docs/screenshots/
├── README.md
└── LICENSE
```

## Setup

You need Git, Python 3 and a modern browser.

```bash
git clone ADD_YOUR_REPOSITORY_URL
cd ADD_YOUR_REPOSITORY_FOLDER
python3 -m http.server 8000
```

Open `http://localhost:8000`. Opening `index.html` directly will not work, because browsers block JavaScript modules loaded from files.

### Deployment with GitHub Pages

1. Push the project to a public repository.
2. Go to **Settings > Pages**.
3. Choose **Deploy from a branch**, then `main` and `/ (root)`.

## Credits

| Asset                                                                                                                   | Use                           |
| ----------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| [Pixel Boats, Top Down by MinZinn](https://minzinn.itch.io/pixel-boats-top-down-game-assets-32x32-64x64-pixel-art-free) | Boat                          |
| FL Houses Demo v1.0 (`ADD_AUTHOR_AND_LINK`)                                                                             | Houses                        |
| JapanProps-02 (`ADD_AUTHOR_AND_LINK`)                                                                                   | Torii, shrine pieces, banners |
| Tiny RPG Character Asset Pack 01 v2.0 (`ADD_AUTHOR_AND_LINK`)                                                           | Villagers                     |

Some sprites are cropped, resized or tinted for the night setting. Lanterns, river and weather are drawn in code.

AI tools, including Claude, helped with design, code and documentation.

## License

The source code is released under the MIT License. See [LICENSE](LICENSE). Third-party art stays under its creators’ terms and is not covered by the MIT License.
