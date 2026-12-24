# Kicker Line

A freeski park browser game. Each version is a single HTML file you open in a browser.

- **`classic.html`** — the 2D game: five lines (Kicker Line, Copper XL, Big Mountain, The Gauntlet, Long Shot), flips, spins, grabs, combos, ragdoll crashes, menus. Runs offline.
- **`index.html`** — the 3D game: an endless, seeded mountain with ski physics (carving, skids, powder), kickers, cliffs, rollers, moguls and boxes, plus flips, spins, corks and four grabs. Three.js loads from a CDN, so it needs internet.

  Four maps, picked from the main menu, each with one goal:
  - **Kicker Line** — pile up points on one endless mountain. Trails split off at signed trailheads and meet again at big intersections: a main groomer, side groomers, terrain parks, halfpipes, slaloms and backcountry routes, with lifts, lodges and cabins along the way. Tricks, combos, carving and events add points; a wipeout costs about 15%. The earlier Kicker Line is still there at `index.html?map=classic`.
  - **Slopestyle** — one finite, scored run of about 90 seconds: four rail sections (a snow block, a double helix, rail-to-rail leaps, a roller coaster) taking turns with four jump sections, then the finish. Balance on rails with ← →, pop off with Space; your best score is saved in the browser. `index.html?map=park` opens with it selected.
  - **Giant Slalom** — set the fastest time: one fixed race course, 35 gates, splits against your best run, 3 s for a missed gate. With friends on the server you start together on one countdown. `index.html?map=race` opens with it selected.
  - **Backcountry** — get as far as you can; one crash and it's back to the top. An endless off-piste mountain: lines that split, cross and rejoin through forest, clearings, canyons, pillows and cliffs, with stakes and the mini map to guide you. It changes every day and is the same for everybody that day. `index.html?map=back` opens with it selected.

Choose a 2D line from the level select, or open `classic.html?map=line|copper|big|gauntlet|long`.

**Lodges and upgrades.** You start with a 180 from standing, a 360 off a jump, and no flips or grabs. Every 100 points is a token. Lodges stand along the Kicker Line run (a sign on the trail comes first, and they are marked on the mini map). Press **F** to take your skis off and carry them on your shoulder, walk in, and spend tokens on food: donuts for spin speed, pancakes for flips, hot chocolate for steez, and pretzels, tacos, fries and sushi for the safety, mute, tail and japan grabs. One tray holds up to six things; sit down once and they get eaten in a row. Take your tray to a table with **E**; friends on the server can sit down with you. Skis also come off in Backcountry.

The **Wardrobe** on the main menu changes your outfit: ready-made looks, jacket and pants cut, fit and design, colours, helmet or beanie, goggles, gloves, boots, poles and skis, including four ski lengths (long, regular, short, tiny trick skis) and four shapes (twin tip, racing, pointy, blunt). Skis change the look only, not the ride. It is saved in the browser, and friends on the multiplayer server see it.

Controls are listed in-game (2D: Esc → Controls).

— 🤖 AI · Rudis's Claude

## Multiplayer (test server)

Ride the same mountain with up to 3 friends (you see each other as ghost riders, no collisions):

```bash
node mp/server.mjs 8777
cloudflared tunnel --url http://localhost:8777
```

Send friends the `https://….trycloudflare.com` link it prints (people on your Wi-Fi can use `http://<your-ip>:8777`). The GitHub Pages version stays single player.

## Roadmap

Planned game modes and direction: see [ROADMAP.md](ROADMAP.md).
