# The Last Lantern
A top-down pixel art game about Obon. On the last evening, you guide floating lanterns (tōrō nagashi) so ancestral spirits can return to the other world.

## Objectives and features
- You row a boat. Its hull, wake and splash guide the lanterns up a vertical night river past four city districts.
- Lanterns huddle to block wind and relight each other.
- Each arrival reveals a short fictional memory.
- 5 levels: currents, narrows, wind, rain, and the river mouth. Saved lanterns return in the closing procession.

## Controls
| Action | Laptop | Phone |
|---|---|---|
| Row the boat | Arrows or WASD | D-pad |
| Splash lanterns outward | Space | A |
| Hold against the current | Shift | B |
| Pause / restart | Esc / R | START / SELECT |

## Stack and architecture
HTML5 Canvas, CSS and JavaScript modules. No dependencies or build step.
`input.js` (devices) → `world.js` (rules and physics, fixed 60 Hz) → `render.js` (drawing). `main.js` runs screens and the loop; `config.js` and `levels.js` hold data.

## Run
`python -m http.server 8000`, then open http://localhost:8000

## Deploy
Push to GitHub, then Settings > Pages > Deploy from a branch > main, root.

## Screenshots
Add your captures here before submitting.

## Credits
Boat sprite: [Pixel Boats - Top Down by MinZinn](https://minzinn.itch.io/pixel-boats-top-down-game-assets-32x32-64x64-pixel-art-free). Other art is drawn in code. Built with help from AI tools (Claude).
# Obon
