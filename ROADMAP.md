# Kicker Line: roadmap

This file is the plan for the game's next modes, set by the game's owner in December 2026. It is written for people and coding agents picking up work. Each mode has a tracking issue on GitHub; read this file first.

## Direction

- **Keep the endless world.** The current infinite map stays as the sandbox for testing new ideas. Don't break it while building other modes. It also becomes the OG mode (mode 4).
- **Add maps with their own game modes.** Modes 1 and 2 are finite courses with a start and a finish. Modes 3 and 4 are infinite.
- **Riding feel is sacred.** Don't change how riding feels (carving, pop, air, landing physics) as a side effect of mode work.
- **Minimal HUD.** No HUD beyond the minigame popups, the kicker speed gauge, and anything a mode below explicitly asks for, such as mode 4's distance counter.

## Modes

### 1. X Games freestyle run (1v1)
- A finite freestyle course with jumps, rails and other features.
- Players take turns; whoever isn't riding spectates the other's run.
- Each player's best run counts.
- Runs are scored on rail grinds, flips, spins, grabs and other tricks.
- **Difficulty tiers:** bigger jumps and a longer course at higher tiers.
- **Needs:** rails and grinding (none exist yet), a trick-scoring system, spectator camera, turn-based match flow.
- **Added Dec 16:** this is a terrain park slopestyle run, a mix of rails and jumps. Keep it decently short and not too crazy; the current jumps are a good base. It tracks your trick points. It must work in single player on the GitHub Pages copy as well as 1v1 on the multiplayer server. Rails and grinding are the first big piece to build.

### 2. Ski racer: giant slalom (1v1)
- A dynamic giant slalom course that's very fast but technical.
- Both players race down at the same time; the first to the finish wins.
- Missing a gate needs a penalty; the exact rule is still to be decided.
- **Difficulty tiers:** speed, gate spacing and how sharp the turns are.
- **Needs:** finite GS course generation, start countdown, synced start, timing and results screen.

### 3. Infinite backcountry (co-op)
- **Status (2026-12-23): first version built.** In `index.html`, map id `back` (`BC`, `bcLayer`, `BCK`, `setWorld`). A graph of lines, new seed per UTC day; riders only see others on the same mountain. Still open: an easy way to join friends (public server).
- An infinite, generated, beautiful and wild backcountry for friends to explore together.
- Natural features, powder snow jumps, cliffs and a "really insane and fun" landscape.
- The goal is exploring and fun, not score.
- **Needs:** a new terrain generator (off-piste, not a groomed run), deep powder riding, natural jump features, and joining up with friends.

### 4. OG mode: the current endless game
- The goal is going the distance.
- Add a distance counter and 3 lives; go as far as you can.
- The current minigames (slalom, halfpipe, Big Air distance) keep appearing every so often.
- The map keeps getting better over time.
- **Public server:** anyone can join and meet others on the slopes.
- **Needs:** lives and game-over flow, distance counter, and a public server (see below).

## Planned feature: instant replay and clips (all modes)

- Keep a rolling buffer of the last ~10 seconds of gameplay.
- After a great jump, the player presses a button to save that clip, without having been screen-recording.
- Still to decide: capture video from the canvas, or record the rider's state and replay it in the engine (lighter, and allows new camera angles).

## Multiplayer: where it stands

- `mp/server.mjs` is a dependency-free Node WebSocket relay that also serves the game.
- It's capped at 4 riders, with no rooms, matches or spectating.
- Every client gets the same map from the shared `SEED`.
- Other riders render as full skier models, posed from the inputs they send at 15 Hz.
- It's run from the owner's computer through a temporary Cloudflare quick tunnel, whose link changes on every restart.
- The GitHub Pages copy is single-player.

Modes 1–3 need rooms or matches; modes 1 and 2 also need a 1v1 lobby. Mode 4 needs real hosting and more than 4 players.

## What already exists to reuse

- **Minigames:** a `MG` system with slalom gates, halfpipe and Big Air distance scoring; bests are saved in `localStorage`.
- **Map:** generated from `(x, z)` and `SEED`, built in sections; `courseOf` places the minigame courses.
- **Skier:** `makeSkier()`, `makePose()` and `poseSkier()` render and pose any number of skiers.
- **Controls:** keyboard, plus touch controls on phones.
- **Test hook:** `window.__ks` gives tests access to the game's internals.
