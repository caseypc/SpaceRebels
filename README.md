# Space Rebels

A single-player browser spaceship survival puzzle. You are alone aboard the damaged R.S.V. Rebel. A dense analog console and a square multifunction screen are your only way home.

## Play locally

Requires Node.js 22 or newer. No packages, API keys, accounts, external assets, or CDNs required.

```bash
npm start
# Open http://localhost:5173
```

Use `PORT=8080 npm start` to change the port. For production run `npm run build` and serve `dist/` with any static web host. The development server is for local use; it listens on all interfaces for remote workspace previews. Run from the project directory.

## Controls

- Allocate the reactor's 100 power units with vertical faders; essentials consume 15 units.
- Enable auxiliary power and cameras with the switches.
- Switch the square screen between CAM, NAV, SYS, COMMS and LOG.
- Follow the flight directive through six connected objectives: optics, attitude, beacon, relay repair, navigation and the jump home.
- Use Tab, Enter/Space and arrow keys for standard controls. Keys 1–5 switch screen modes; P pauses.
- Sound is opt-in. The manual opens on a new save and is always available from the header.
- Progress automatically saves in this browser. Closing the tab pauses the mission. Hidden tabs and the open manual consume no oxygen. New Mission asks before replacing progress.

## Checks

```bash
npm run check
npm test
npm run build
```

GitHub Actions runs syntax checks and game-engine tests on pushes and pull requests.

## Structure

- `src/game.js`: deterministic state transitions, interlocks, life support and save validation.
- `src/main.js`: accessible DOM controls, rendering, local saves and optional synthesized sounds.
- `src/style.css`: metal console, cyan displays and responsive panel layout.
- `tests/game.test.js`: complete mission route, unsafe actions, pause/failure, saves and oxygen.
- `docs/GAME_DESIGN.md`: scope, solutions, architecture and future expansion.

This is a complete first playable scenario, not a full campaign. Saves are device/browser-local and may be unavailable in restricted browser storage. There is no backend, multiplayer, walking mode or AI dependency. Screen art and audio are generated locally with Canvas and Web Audio.
