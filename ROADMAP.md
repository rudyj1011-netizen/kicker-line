# Kicker Line: roadmap

This file is the plan for the game's next modes, set by the game's owner in December 2026. It is written for people and coding agents picking up work. Each mode has a tracking issue on GitHub; read this file first.

## Direction

- **Keep the endless world.** The current infinite map stays as the sandbox for testing new ideas. Don't break it while building other modes. It also becomes the OG mode (mode 4).
- **Add maps with their own game modes.** Modes 1 and 2 are finite courses with a start and a finish. Modes 3 and 4 are infinite.
- **Riding feel is sacred.** Don't change how riding feels (carving, pop, air, landing physics) as a side effect of mode work.
- **Minimal HUD.** No HUD beyond the minigame popups, the kicker speed gauge, and anything a mode below explicitly asks for, such as mode 4's distance counter.

## Smoothness (built Dec 27, 2026)

- **Rule: nothing gets built in one go while riding.** Builders of lodges, lifts, signs, snow, trees and skiers are generators: `yield` means "may be put down here", `yield 1` means "not before the next frame". `jobAdd(it, priority)` queues one, `jobsRun(ms)` works through the queue each frame, `jobEnd` finishes one now, `allOf(it)` runs one to the end.
- **Shared temporaries** (`_eu`, `_m4` and so on) must not be relied on across a `yield`.
- **Graphics card:** `warm(o)` readies shaders and textures before something is shown, `inTurn` reveals a building piece by piece, `warmUp` does the things met later while the title is up, and `keepShaders` stops finished shaders being thrown away.
- **Canvases painted during a ride** use `CPU` (`willReadFrequently`), or the page waits for the graphics card.
- **Regions** are laid out ahead by `klAhead`. The world they make is the same as before.

## First person view (built Dec 25, 2026)

- **What:** View in the pause menu switches between 3rd and 1st person on every map. Saved in the browser (`kickerline3d_view`).
- **View in the air (second pass):** the body's rotation is drawn between physics steps (`R.drawQ`). A spin alone keeps the horizon level, a flip lets go of it, decided by the trick (`FP.lvl`) and not by which way up he is. The view's turning speed is eased (`FP.w3`), and so is the swing back after landing.
- **Own body:** trunk and head aren't drawn. Arms and legs end on a soft straight line across the limb as seen on screen (`ownGhost`, vertex attribute `own`), so you never look into an open sleeve. Looking straight down a leg shows just the boots.
- **How:** `fpCamera` runs last in `updateCamera` and blends the camera to the rider's eyes (`FP.w`). On snow it looks along the line he's riding with a little lean; in the air it's fixed to his body, so spins and flips go round as he would see them. `fpLive` says when it applies: not in a crash, a shop, the wardrobe or while aiming the rifle.
- **His own body:** the head, hood and collar are skipped by the `uHead` uniform (their shadow stays), and `FPSKIN` drops anything right against the lens. `POSE.fp` lifts the gloves into view on snow. Riding physics are untouched.
- **Field of view:** `FOV.v` (30 to 110, 70 = as designed, saved as `kickerline3d_fov`). `fovCamera` scales whatever zoom the active camera asked for, so new cameras need no extra work. The rifle sight, fitting room, food menu and title screen keep their own. `FOV.side` is how far sideways the picture reaches; use it for anything hidden when out of view.

## Other skiers (built Dec 25, 2026)

- **Where:** Kicker Line map only (`KL`). `crowdBusy(e)` is the headcount rule by trail rating; `crowdLone(e)` marks the double blacks, which stay empty (owner's rule). At most 20 people at once, 7 on phones (`CROWD.most`).
- **How:** `crowdThink` tries lanes a few seconds ahead against jumps, rails, arch posts (`crowdWalls`), trees, each other and the player; `crowdRide` does the turns; `crowdYou` is contact with the player. Runs are not synced between friends online.
- **Looks:** the same skier model as the player, with two lighter versions further off. No sounds, by the slope sound rule.
- **Bodies:** three levels of detail from the same builder (`skierShape(B, o, far)`), then `crowdLite` thins small parts without joining surfaces that face different ways. Never merge by position alone: it tore off poles, cuffs and skis.
- **Movement:** `CWK.tip` is how far each type leans. `A.plant` is the pole plant, `A.rest` standing about, `A.sat` sitting up after a fall, `A.loose` extra idle motion; the player never sets them. Bumps under 0.6 s of air are absorbed instead of jumped.
- **Open:** tune crowd size and how readily they dodge from the owner's notes.

## Biathlon, experimental (built Dec 24, 2026)

- **Course:** flag `BI`, map id `biath`. It is a race (`GS` is on too), so the clock, splits, nets, finish, mini map and results card are the Giant Slalom ones. Pitch, bends and rollers are in `BI_PITCH`, `BI_LEAN` and `BI_ROLL`; the two ranges are in `BIR` (position, target size). Targets are 40 m away on the rider's left. Auto-skating is faster on this map only, so the flat ranges don't drag.
- **Rifle:** all state in `BIA` (`st`: go, up, aim, down). `biaUse` takes it out or puts it away, `biaFire` shoots, `biaStep` runs sway, pulse and breath, `biaCamera` blends from the chase camera to the sights. `BI_PEN` is the 10 s per target left standing; skipping a range costs all five.
- **Sound on the slopes (owner's rule, Dec 24):** carving, ski on snow, landing poofs, rail and box grinds, and a slight breeze that keeps going in the air; nothing else. No gate, takeoff, thump or chime sounds; the rifle is the one exception. `sfx.land` mixes `poofG` (groomed) and `poofP` (powder) by the snow at the landing spot. Carve, scrape, spray and poofs go through `sfx.crisp`, past the master filters that made them dull; wind and glide stay on the dark bus. The fire (`fire`) skips the master filter (`sfx.clear`), which is what made it muffled.
- **Materials (Dec 24):** `real(set, opts)` is the one factory for solid surfaces: 13 tiling sets baked on the GPU (`SURFG`), with edge wear, settled snow (`snow`), object-space projection (`pos`) for meshes without UVs, and per-vertex lamp light indoors (`room`). Use `sheetMat` for hanging cloth, `plateOf` for signs, `drift()` for roof snow, `tm(k)`/`rm(k)` for building parts (`'red~cloth'`, `'blue~gloss'`, `'gold~glass'`). Don't add flat `MeshStandardMaterial` colours for things seen up close.
- **Open:** the owner has not played it yet. Tune sway, target size, penalty and course length from their notes.

## Parks, rails, trails and skis, pass 2 (built Dec 23, 2026)

- **Sections:** `SECT` is the catalogue, each entry built with `sectKit` (rails, kickers, quarter walls, snow blocks, random mirroring) and sorted by class: short/long and simple/crazy. `dealSect` deals them like a shuffled deck, so nothing repeats until the pack is used. To add one, add an entry to `SECT`.
- **Rails:** `mkRail` takes a list of points (distance along, sideways, height above the hill), so a rail can bend, loop from side to side, sag, arch or kink. `next` links rail-to-rail gaps (left/right picks at a fork), and `railAim` helps the rider come down on the steel when it bends.
- **Jumps:** kickers can have sawn-off side walls (`cut`) with banners, a steeper lip (`st`) and wavy quarter walls. Brushing a cut wall slides along it (`cutSide`) and is not a crash.
- **Slopestyle:** the order is `SP_SET`.
- **Trails:** detours (`KLD`: woods, lane, gully, glade, bobsled) leave a trail at a random point and merge back later, on top of the cut-throughs between trails.
- **Skis:** `slen` and `stip` in `WARD`, shapes in `SKCUT`, lengths in `SKL`. Looks only.
- **Tray:** `TOK.tray` is a list of up to six foods; friends get it as one number (`trayCode`).
- **Online:** the new layouts use the map ids `line3` and `park2`, so someone on an old copy isn't shown on the new snow.

## Coach cash-in and race slaloms (built Dec 23, 2026)

- **Points are at risk.** `tpAdd` no longer pays. `coachCash` (on foot, lodge counter, `cash` prompt) turns `TP.score` into dollars at `PAY` points each and sets it to zero. `tpWipe` loses everything. `sure()` asks for a second press before R, View or a pause menu button throws points away, and `beforeunload` warns when closing the page. Only dollars are saved. "Best cash-in" is the most points handed over at once (`kickerline3d_best_cashin`). Slopestyle has no lodge, so it still pays at the finish.
- **Slaloms:** `klSlalom` deals phrases of gates (`SL_SET`: flow, quick, long, hold, open). The offset of each gate comes from its spacing and from how the trail bends there, so the turns stay holdable. `slLine` is the racing line. `buildSlalom` draws a course one segment at a time, sharing `hingedGate`, `safetyNets` and `finishCorral`-style crowds with Giant Slalom. `slStep` handles pole hits and nets. `SL_MEDAL` sets medal times against `f.par`.
- **Fixed:** clipping a gate in Giant Slalom called a sound function that no longer existed and stopped the frame. It has its own sound now (`gate`).

## Dollars, gear, lifts and cliff lodges (built Dec 23, 2026)

- **HUD:** `#cash` top left (`cashHud`), score card top right (`distHud`, `tpSide`), combo and last bonus under it (`nowHud`).
- **Pace:** all food costs $5,930. Estimated for a rider earning about 17,000 points a minute: roughly an hour to max out. Prices are in `FOODS` and `GEAR`.
- **Gear:** `GEAR` lists what each lodge number adds, `GATE` says which wardrobe choices need buying, `owns` checks it. `TOK.far` is the furthest lodge reached, `TOK.own` what's bought. `wSet` puts on what you own and tries on what you don't (`WD.trial`); `wBuy` pays. `openGear` is the same panel inside a lodge.
- **Lifts:** `klLifts` places them (`S.lifts`), `klGap` builds a jump with a lift through its gap, `klProve` strings the cable and removes any lift that comes too low, needs towers over 25 m or can't be cleared. `S.pads` levels the ground under stations. `liftOver` pays the bonus.
- **Cliff lodges:** `h.view`, chosen in `klTown`; `dropOff` carves the slope below, `LGV` is the floor plan with the window counter, `lay(h)` picks the plan.
- **Saves:** raising `SAVEV` wipes every player's saved scores, dollars and outfit once, the next time they load the game.
- **Friends must run the same version:** the map id is `line4`.

## Lodges, walking and upgrades (built Dec 23, 2026)

- **On foot:** `R.state === 'walk'`, all state in `WK`. `skisKey` (F, d-pad up, SKIS button) brakes to a stop first. `stepWalk`, `walkCamera` and `poseFoot` do the rest. Slopestyle and Giant Slalom keep the skis on.
- **Lodges:** huts of type `lodge`, laid beside the main run in `klLay` every 550 to 1,500 m, kept away from jumps and other trails. `LGE` holds the floor plan, `hutXZ`/`toHut` convert between lodge and world coordinates, `h.sign` is the trail sign.
- **Guests:** one pool (`NPC`, 17, or 8 on phones) moves to whichever lodge is near.
- **Tokens and food:** `TOK`, `UP`, `FOODS`, saved under `kickerline3d_bag`. The coach pays $1 per `PAY` (500) points and Kicker Line tricks score × `EARN` (0.88). Each entry in `FOODS` has two menus, `names[0]` for wooden lodges and `names[1]` for glass ones; on a tray 1-7 are wooden, 8-14 glass. `USE` is the level picked with the pause menu sliders, `lvNow(k)` what's in force. Bags saved before this (`pv` under 2) have their dollars × 0.3, the same buying power; `tokAdd` now only pays for a Slopestyle finish. The demo rider ignores the limits.
- **Tricks:** `UP.spin`, `UP.flip`, `UP.steez` and `UP.grab` gate and scale spins, flips, style and grabs.
- **Sound:** everything is synthesized in code when the page loads (`SOUNDS`, `LOOPS`); there are no audio files. Impulse responses must use the audio context's own sample rate.

## Kicker Line 2.0 (built Dec 23, 2026)

Rebuilt from scratch as the owner asked: "one mega infinite playground". Map id `line` (`KL`). The earlier generator is kept at `?map=classic`.

- **Mountain:** `klLay` lays out regions: an intersection, three or four spans of trails side by side, then the next intersection. Every trail has a type (`main`, `groom`, `park`, `pipe`, `slalom`, `back`), and the main groomer is always one of the choices. Some backcountry routes swing far out to the side. Everything a trail carries (jumps, rails, gates, pipe) hangs off that trail, in `e.feats`.
- **Trailheads:** an arch and board over each entrance (`headsOf`), plus trail boards at the intersections.
- **Life:** lifts with moving chairs and a queue, lodges, cabins, shacks, ski patrol and people (`S.huts`, `S.lifts`).
- **Points (`TP`):** tricks and rails times a combo (up to x4), a trickle for fast clean carving, and bonuses for slaloms, pipes and clean park runs. A wipeout loses all of them; see the coach above. Friends' totals show under yours.
- **Skier and wardrobe:** `skierShape` (one skinned mesh), `skPaint` (one painted picture per rider), `dressSkier`, `WARD` and `LOOKS` (the choices), `fitCode` / `fitRead` (the outfit as a short code, saved in the browser and sent to friends).

**Open**
- The owner has not ridden it yet: tune trail mix, point values and the wipeout cost from their notes.
- The 760 m Big Air course is only in the classic map.
- More challenges built on the points.
- "Riding feel is sacred" still holds: carving, pop, air and landing were not touched.

## Each mode has one goal and one score (Dec 23)

| Mode | Goal | Score |
| --- | --- | --- |
| Kicker Line | pile up points and cash them in; a wipeout loses them | points |
| Slopestyle | the most points in one run | points |
| Giant Slalom | the fastest time | time |
| Backcountry | as far as you can on one life; a crash sends you back to the top | distance |
| Biathlon (experimental) | the fastest time, 10 s for every target left standing | time |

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
- Other riders render as full skier models, posed by the same code as the player on every frame drawn. Riders send 30 times a second with a time stamp (`T`), pose inputs only when they change and everything once a second. `mpHear` keeps a short buffer; `mpTick` plays it back 40 to 300 ms behind, depending on how uneven the connection is, and carries on briefly when a message is late. Old clients and `mp/bot.mjs` still work.
- It's run from the owner's computer through a temporary Cloudflare quick tunnel, whose link changes on every restart.
- The GitHub Pages copy is single-player.

Modes 1–3 need rooms or matches; modes 1 and 2 also need a 1v1 lobby. Mode 4 needs real hosting and more than 4 players.

## What already exists to reuse

- **Minigames:** a `MG` system with slalom gates, halfpipe and Big Air distance scoring; bests are saved in `localStorage`.
- **Map:** generated from `(x, z)` and `SEED`, built in sections; `courseOf` places the minigame courses.
- **Skier:** `makeSkier()`, `makePose()` and `poseSkier()` render and pose any number of skiers.
- **Controls:** keyboard, plus touch controls on phones. Touch goes in through `PAD` (`touchPad`, `THB`), so a phone rides like a controller.
- **Test hook:** `window.__ks` gives tests access to the game's internals.

## Jump physics, grabs and dials (Dec 23, 2026)

- **Bumps:** off the built takeoffs, the snow is felt over a ski length (`snowUnder`) and the legs can only push the body so hard (`LEGS`, `R.bv`), so short sharp bumps no longer fire you off at odd angles. You leave the snow when it falls away faster than you can (`flies`). Kickers, ramps, pipes and boxes ride as shaped (`built`), so the ideal-speed popup still holds.
- **Grabs:** each entry in `GRABS` is now a full pose (hips, twist, both skis, both arms, knees, body tilt) with no special cases in `poseSkier`. The tilt is drawn only; the flight and landing don't use it.
- **Dials:** the mini map draws the real hill (`topoTile`: shading, 10 m contour lines, trees) one 64 m square a frame, under a turning compass ring.

## Giant courses, poles, guns and ski patrol (Dec 27, 2026)

- **Courses:** giant jump courses, braided jump lines and links are part of the region layout (`BCL`), with their own trail kinds; shops stand on levelled `S.pads`.
- **Poles:** the push fades out with speed, so it never changes the ride at pace.
- **Guns:** `GUNS` is the table (price, fire rate, scope), `GN` the state, `gunRay` the hit test. Owned guns are saved with the gear list as `gun_<id>`.
- **Patrol:** `WL` holds the stars and the chase; `COPV` is patrol speed per star level. Local to each player, not shared over multiplayer.
- **Getting away:** each star level has a fixed number of officers, and they tire in a long chase. In tests: 18 m/s loses 1 or 2 stars, 25 m/s loses 3 (about 50 s), 33 m/s loses 5 (about 72 s). Slower than that, you're caught.
- **Not play-tested by a person yet:** chase difficulty and gun feel.

## Lodge people, ammo, falls and weaving jump lines (Dec 27, 2026)

- **Lodge people:** `folkGrid` cuts each lodge floor into squares and `folkField` finds the way round the furniture. `folkAct` is what each person does (`n.mood`: hands, duck, cower, flee, return, or `n.trip` for an errand). `talkTree` holds the conversations, `robGo` the robberies, `footCops` the officers who come in on foot.
- **Falls:** `ragMake` / `ragStep` is a 13-point body with limb limits, used for shot skiers, lodge people, patrol and mid-air crashes. It goes to sleep once it lies still.
- **Ammo:** `TOK.am` holds the spare pistol and rifle rounds, `TOK.mags` what is left in each gun.
- **Jump lines:** `klWeave` lays the two strands, `klBraid` puts the kickers on them (rebuilt Dec 28, see below). `jumpLine` marks trails where other skiers do tricks (`flyTrick`).
- **Halfpipe and quarter pipes:** the wall always launches you, and landing keeps whichever way you're facing. Regular jumps still line you up as before.
- **Signs:** each trailhead banner stands across its own trail, square to it and level with the ground there; banners read from both sides.
- **Not play-tested by a person yet:** robbery payouts, how fast patrol arrives (about 7 to 10 s), pipe feel, crowd size on the jump lines.

## Keyboard and mouse, one hand each (Dec 27, 2026)

- Steering moved from the arrows to A D, crouch to Shift, and two grabs to the mouse buttons, so the left hand rides and the right hand looks, like the two sticks on a controller. The arrow keys still ride.
- The mouse is held while you ride (Esc lets go and pauses). Browsers that refuse to hold it fall back to following the pointer.
- W is the poles below about 25 km/h and a front flip in the air. A press that started as a push never turns into a flip off the next lip.
- Back to the top is now hold R, because R sits next to E.

## Crossing jump lines, redrawn (Dec 28, 2026)

- **Three layouts**, drawn by hand on a board and baked into `WEAVES`; `klWeaveOf(n)` deals them in turn: four crossings, three crossings with more little jumps between, and an all-giant one with three. Crossings are 75 to 96 degrees.
- **Turned jumps** (`f.yw`): these kickers point along their trail, not straight down the hill. Never read `f.x` / `f.z0` on them directly; ask `kU` (along), `kS` (across), `kX` / `kZ` (a spot on it), `kH` (snow along the middle), `kA` / `kB` (reach down the hill).
- They have their own snow mesh, turned with them (`turnParts`, `turnGeo`), and the hill's own mesh ducks underneath.
- **Sizes** are in `TURN`; `weaveV` works out the speed you'll have, `turnJump` places the lip so the crossing falls where the drawing says in the flight. The trail is cut level across its width where it cuts across the hill (`bcFinish`).
- **Around them:** neighbouring trails are pushed out, chairlift cables keep clear of the flight paths (`underTurn`), other skiers time a crossing just ahead of or behind whoever is coming the other way.
