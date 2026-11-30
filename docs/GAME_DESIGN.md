# Space Rebels: Dead Reckoning

## Premise and presentation

The player wakes alone aboard a damaged spaceship. Interaction happens entirely through a physical-looking instrument console, inspired by the supplied synthesizer reference: brushed gray panels, recessed screens, cyan waveforms, faders, switches and mechanical buttons. The top-right square screen acts as a multifunction computer. On narrow displays it appears first, followed by the directive and remaining panels. No proprietary Fallout artwork or assets are used.

The objective is to reach Haven station. Recovered messages reveal that the player remained aboard to guide a crew evacuation. Haven's controller stayed to guide the Rebel home.

## Scenario solution (spoilers)

1. Heat 20, auxiliary on, camera on; acquire camera feed in CAM.
2. Thrusters 25. Pulse port three times to reduce drift from +14 to +2; lock attitude.
3. Tune 142 MHz and gain 60; decode beacon.
4. Select SYS. Set heat and thrusters to 0, drone to 30; deploy repair drone.
5. Select NAV. Choose Haven and set heading to 73; plot corridor.
6. Camera off, drone 0, heat 0, thrusters 0, jump 65; engage jump drive.

All steps require auxiliary bus power and total demand no greater than 100. Default essentials consume 15. Camera demand is 15 while enabled. The exact requirements appear in the flight directive; no outside knowledge is necessary. Signal and heading tolerances are ±2. Safe drift is ±2 m/s. Wrong actions produce feedback without permanently breaking a run.

## Simulation

Six sequential, explicitly gated objectives. Inputs change allocation immediately; action buttons resolve tasks. Oxygen starts at 100 and drains 0.015 per visible active second, or 0.06 during overload. Oxygen depletion ends the mission. Victory and defeat freeze simulation. Pause, hidden tabs and the manual suspend oxygen consumption. Offline time is never charged. Each one-second callback accounts for one simulation second; browser throttling can slow the game rather than impose catch-up penalties. There are no randomized unavoidable deaths.

The power bus blocks action when overloaded. Players can always rebalance controls. Camera feeds show a procedural star field, planet and debris. SYS reports system health; NAV handles route selection; COMMS provides signal feedback; LOG keeps the last 30 messages. Sound uses short optional Web Audio tones. Reduced-motion settings disable continuous screen animation.

## Architecture and persistence

ES modules without dependencies. The pure engine returns cloned state, keeping DOM/audio/storage outside rules. Save version 1 validates primitive types, finite numeric ranges, mode, route, terminal flags and logs before restoring. Storage errors leave the game playable with a visible save warning. Use textContent for recovered logs. Browser localStorage is a convenience, not a security boundary or anti-cheat mechanism. No data leaves the game.

Static deployment uses npm run build. The repository contains no generated build output. The development server only serves HTML, JS, CSS and SVG and denies dotfiles; use a proper static host for production. Hosted deployments can restrict access independently of the game.

## Expansion roadmap

- More scenarios, branching decisions and persistent campaign saves.
- Clickable drone-room maps and multi-step repairs rather than one gated repair action.
- Expanded external camera channels and instruments.
- Fuel, thermal management, inventory and optional difficulty presets.
- Remappable keys, audio volume and further assistive-technology testing.
- Optional Laravel accounts and cloud saves if cross-device progression is needed.

The first release deliberately focuses on one complete console-driven mission. It has no multiplayer, walking, server persistence, procedural campaign or real 3D flight physics.
