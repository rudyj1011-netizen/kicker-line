# Kicker Line

A freeski park browser game. Each version is a single HTML file you open in a browser.

- **`classic.html`** — the 2D game: five lines (Kicker Line, Copper XL, Big Mountain, The Gauntlet, Long Shot), flips, spins, grabs, combos, ragdoll crashes, menus. Runs offline.
- **`index.html`** — the 3D game: an endless, seeded mountain with ski physics (carving, skids, powder), kickers, cliffs, rollers, moguls and boxes, plus flips, spins, corks and four grabs. Three.js loads from a CDN, so it needs internet.

Choose a 2D line from the level select, or open `classic.html?map=line|copper|big|gauntlet|long`.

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
