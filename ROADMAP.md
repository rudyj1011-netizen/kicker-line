# Kicker Line: roadmap

This file is the plan for the game's next modes, set by the game's owner in December 2026. It is written for people and coding agents picking up work. Each mode has a tracking issue on GitHub; read this file first.

## Direction

- **Keep the endless world.** The current infinite map stays as the sandbox for testing new ideas. Don't break it while building other modes. It also becomes the OG mode (mode 4).
- **Add maps with their own game modes.** Modes 1 and 2 are finite courses with a start and a finish. Modes 3 and 4 are infinite.
- **Riding feel is sacred.** Don't change how riding feels (carving, pop, air, landing physics) as a side effect of mode work.
- **Minimal HUD.** No HUD beyond the minigame popups, the kicker speed gauge, and anything a mode below explicitly asks for, such as mode 4's distance counter.

## Lodges, walking and upgrades (built Dec 23, 2026)

- **On foot:** `R.state === 'walk'`, all state in `WK`. `skisKey` (F, d-pad up, SKIS button) brakes to a stop first. `stepWalk`, `walkCamera` and `poseFoot` do the rest. Slopestyle and Giant Slalom keep the skis on.
- **Lodges:** huts of type `lodge`, laid beside the main run in `klLay` every 550 to 1,500 m, kept away from jumps and other trails. `LGE` holds the floor plan, `hutXZ`/`toHut` convert between lodge and world coordinates, `h.sign` is the trail sign.
- **Guests:** one pool (`NPC`, 17, or 8 on phones) moves to whichever lodge is near.
- **Tokens and food:** `TOK`, `UP`, `FOODS`, saved under `kickerline3d_bag`. `tokAdd` pays 1 token per 100 points. The demo rider ignores the limits.
- **Tricks:** `UP.spin`, `UP.flip`, `UP.steez` and `UP.grab` gate and scale spins, flips, style and grabs.
- **Sound:** everything is synthesized in code when the page loads (`SOUNDS`, `LOOPS`); there are no audio files. Impulse responses must use the audio context's own sample rate.

## Kicker Line 2.0 (built Dec 23, 2026)

Rebuilt from scratch as the owner asked: "one mega infinite playground". Map id `line` (`KL`). The earlier generator is kept at `?map=classic`.

- **Mountain:** `klLay` lays out regions: an intersection, three or four spans of trails side by side, then the next intersection. Every trail has a type (`main`, `groom`, `park`, `pipe`, `slalom`, `back`), and the main groomer is always one of the choices. Some backcountry routes swing far out to the side. Everything a trail carries (jumps, rails, gates, pipe) hangs off that trail, in `e.feats`.
- **Trailheads:** an arch and board over each entrance (`headsOf`), plus trail boards at the intersections.
- **Life:** lifts with moving chairs and a queue, lodges, cabins, shacks, ski patrol and people (`S.huts`, `S.lift`).
- **Points (`TP`):** tricks and rails times a combo (up to x4), a trickle for fast clean carving, and bonuses for slaloms, pipes and clean park runs. A wipeout costs 15%, at least 500, never below zero. Friends' totals show under yours; the best total is saved.
- **Skier and wardrobe:** `skierShape` (one skinned mesh), `skPaint` (one painted picture per rider), `dressSkier`, `WARD` and `LOOKS` (the choices), `fitCode` / `fitRead` (the outfit as a short code, saved in the browser and sent to friends).

**Open**
- The owner has not ridden it yet: tune trail mix, point values and the wipeout cost from their notes.
- The 760 m Big Air course is only in the classic map.
- More challenges built on the points.
- "Riding feel is sacred" still holds: carving, pop, air and landing were not touched.

## Each mode has one goal and one score (Dec 23)

| Mode | Goal | Score |
| --- | --- | --- |
| Kicker Line | pile up points; a wipeout costs 15% | points |
| Slopestyle | the most points in one run | points |
| Giant Slalom | the fastest time | time |
| Backcountry | as far as you can on one life; a crash sends you back to the top | distance |

## Modes

### 1. X Games freestyle run (1v1)
- A finite freestyle course with jumps, rails and other features.
- Players take turns; whoever isn't riding spectates the other's run.
- Each player's best run counts.
- Runs are scored on rail grinds, flips, spins, grabs and other tricks.
- **Difficulty tiers:** bigger jumps and a longer course at higher tiers.
- **Needs:** spectator camera, turn-based match flow.
- **Built Dec 23 (first version, single player):** the slopestyle course, rails and boxes with balance, trick scoring, best run and a finish screen. Still to do: 1v1 turns, spectating, difficulty tiers.
- **Added Dec 16:** this is a terrain park slopestyle run, a mix of rails and jumps. Keep it decently short and not too crazy; the current jumps are a good base. It tracks your trick points. It must work in single player on the GitHub Pages copy as well as 1v1 on the multiplayer server. Rails and grinding are the first big piece to build.

### 2. Ski racer: giant slalom (1v1)
- **Status (Dec 23): first version built.** Map id `race` (`GS`, `GSC`, `RC`). One fixed course, 35 gates, about 1.3 km; clean runs take about 65-90 s. A missed gate costs 3 s, a crash only costs the time it takes to get up. With friends on the course everybody waits in the start for one countdown, and the finish card shows all times. Still open: difficulty tiers.
- A dynamic giant slalom course that's very fast but technical.
- Both players race down at the same time; the first to the finish wins.
- Missing a gate costs 3 seconds.
- **Difficulty tiers:** speed, gate spacing and how sharp the turns are.

### 3. Infinite backcountry (co-op)
- **Status (2026-12-23): first version built.** In `index.html`, map id `back` (`BC`, `bcLayer`, `BCK`, `setWorld`). A graph of lines, new seed per UTC day; riders only see others on the same mountain. Still open: an easy way to join friends (public server).
- An infinite, generated, beautiful and wild backcountry for friends to explore together.
- Natural features, powder snow jumps, cliffs and a "really insane and fun" landscape.
- The goal (changed Dec 23): get as far as you can without crashing. One crash and you start again from the top; friends see each other's distance and can restart together.
- **Needs:** a new terrain generator (off-piste, not a groomed run), deep powder riding, natural jump features, and joining up with friends.

### 4. OG mode: the current endless game
- **Superseded Dec 23** by Kicker Line 2.0 above: points instead of distance and lives. The public server idea still stands.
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

## Jump physics, grabs and dials (Dec 23, 2026)

- **Bumps:** off the built takeoffs, the snow is felt over a ski length (`snowUnder`) and the legs can only push the body so hard (`LEGS`, `R.bv`), so short sharp bumps no longer fire you off at odd angles. You leave the snow when it falls away faster than you can (`flies`). Kickers, ramps, pipes and boxes ride as shaped (`built`), so the ideal-speed popup still holds.
- **Grabs:** each entry in `GRABS` is now a full pose (hips, twist, both skis, both arms, knees, body tilt) with no special cases in `poseSkier`. The tilt is drawn only; the flight and landing don't use it.
- **Dials:** the mini map draws the real hill (`topoTile`: shading, 10 m contour lines, trees) one 64 m square a frame, under a turning compass ring.
