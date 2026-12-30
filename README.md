# Kicker Line

A freeski park browser game. Each version is a single HTML file you open in a browser.

- **`classic.html`** — the 2D game: five lines (Kicker Line, Copper XL, Big Mountain, The Gauntlet, Long Shot), flips, spins, grabs, combos, ragdoll crashes, menus. Runs offline.
- **`index.html`** — the 3D game: an endless, seeded mountain with ski physics (carving, skids, powder), kickers, cliffs, rollers, moguls and boxes, plus flips, spins, corks and four grabs. Three.js loads from a CDN, so it needs internet.

  Five maps, picked from the main menu, each with one goal:
  - **Kicker Line** — pile up points on one endless mountain. Trails split off at signed trailheads and meet again at big intersections: a main groomer, side groomers, terrain parks, halfpipes, slaloms and backcountry routes, with lifts, lodges and cabins along the way. Tricks, combos, carving and events add points, but they are only yours once the coach at a lodge has turned them into dollars: a wipeout, a restart or leaving the game loses every point you are carrying. Slaloms are full race courses with hinged gates, safety nets, a crowd, splits and gold, silver and bronze times. The earlier Kicker Line is still there at `index.html?map=classic`.
  - **Slopestyle** — one finite, scored run of about 90 seconds: four rail sections (a snow block, a double helix, rail-to-rail leaps, a roller coaster) taking turns with four jump sections, then the finish. Balance on rails with ← →, pop off with Space; your best score is saved in the browser. `index.html?map=park` opens with it selected.
  - **Giant Slalom** — set the fastest time: one fixed race course, 35 gates, splits against your best run, 3 s for a missed gate. With friends on the server you start together on one countdown. `index.html?map=race` opens with it selected.
  - **Backcountry** — get as far as you can; one crash and it's back to the top. An endless off-piste mountain: lines that split, cross and rejoin through forest, clearings, canyons, pillows and cliffs, with stakes and the mini map to guide you. It changes every day and is the same for everybody that day. `index.html?map=back` opens with it selected.
  - **Biathlon** (experimental) — ski, stop, shoot. A downhill course with two shooting ranges, five targets each; the second range has smaller ones. Every target left standing adds 10 seconds. `index.html?map=biath` opens with it selected.

Choose a 2D line from the level select, or open `classic.html?map=line|copper|big|gauntlet|long`.

**Lodges and upgrades.** You start with a 180 from standing, a 360 off a jump, and no flips or grabs. At a lodge, the coach at the left end of the counter pays $1 for every 500 points you bring in, and the first time you reach each lodge pays $25. Dollars buy food (upgrades), clothes and skis. Lodges stand along the Kicker Line run (a sign on the trail comes first, and they are the red houses on the mini map). Press **F** to take your skis off and carry them on your shoulder, park them on the rack outside with **E** (**X** on a controller), then walk in. You can walk in with your skis, but you can't order, shop or sit until they're parked. Spend dollars on food, a better dish at every level. Glass lodges do fine dining: steak for spin speed ($30 flat iron to $200 A5 wagyu), lobster for flips ($45 to $280), truffle pasta for steez ($35 to $220), and oysters, tuna tartare, duck confit and omakase sushi for the safety, mute, tail and japan grabs ($20 to $55). Wooden lodges do comfort food at the same prices: barbecue, fondue, stews, nachos, a cheeseburger, fried chicken and prime rib. Either one unlocks the same thing. One tray holds up to six things; sit down once and they get eaten in a row. Take your tray to a table with **E**; friends on the server can sit down with you. Skis also come off in Backcountry.

**Crossing jump lines.** Two trails that keep cutting across each other at nearly right angles, with a jump over every crossing. Three layouts: two with little fun jumps along the way, and one that is nothing but 80 metre giants.

**Giant jump courses.** The Kicker Line map has oversized jump courses spread down the mountain: a snow crown to jump through, wing-shaped takeoffs, cones, a big snow donut you can ski up and over, and gaps over trees, over chairlifts and over other jumps. In the crossing jump lines (Spaghetti Junction, Double Trouble, Crossfire) two trails weave back and forth, and where they cross both have a giant kicker, so you can meet other skiers, or hit them, in mid air. The jumps are shaped for about 70 to 90 km/h at the lip; the speed bar on the way in shows the right speed for each.

**Keyboard and mouse.** Left hand on the keys, right hand on the mouse.

| | Keys and mouse |
| --- | --- |
| Carve, spin, balance on a rail | A D |
| Crouch, tuck in the air | hold Shift |
| Pop | Space |
| Stretch out in the air | hold Space again once you're up |
| Push with your poles (when slow), front flip in the air | W |
| Hockey stop, back flip in the air | S |
| Grabs, hold in the air | left click safety, right click tail, E mute, Q japan |
| Look around, look ahead again | move the mouse, middle click |
| Back to the top | hold R |

A tap on A or D leans halfway and a hold goes all the way over. The mouse looks around freely and swings back downhill by itself when you leave it alone. Mouse speed is in the pause menu. The arrow keys still work: left and right carve, down crouches, up pushes, with C and Z for the safety and tail grabs. Menus take W A S D and Space too.

**Pole pushes.** Push with your poles (↑ or W, LB on a controller, PUSH on a phone) to get going from slow speeds. It helps a lot from a standstill and hardly at all once you're up to speed.

**Gun shops.** Small wooden shacks beside the far back trails, brown houses on the mini map. Two in each region, the first about 1,080 m down. Pistols from $250, rifles from $1,000 to $5,000 for the gold SCAR. Guns work on the Kicker Line map only. Once you own one, there are no children on the hill. The shacks also sell pistol and rifle rounds; a new gun comes with two spare magazines, and guns of one type share the same supply. They work inside the lodges too.

| | Out / away | Aim | Fire | Zoom or scope | Reload | Swap |
| --- | --- | --- | --- | --- | --- | --- |
| Keyboard and mouse | G | mouse | click | right click | R | 1-9 or wheel |
| Controller | D-pad down | right stick | RT | LT, on foot only | X | D-pad left / right |
| Phone | GUN | drag, or slide on SHOOT | SHOOT | AIM | RELOAD | NEXT |

On skis with a controller, LT always brakes, gun or no gun, and shots go close to the crosshair without zooming in.

**Cash on bodies.** Ski or walk past somebody you've shot and what was in their pockets is yours, no button needed. A green $ hangs over anybody you haven't been to yet, and they're green dots on the mini map.

**Lodge people.** They eat, chat, wander to the counter, the fire and each other's tables, and you can talk to any of them with **E** (**X** on a controller) and pick your answers: snow reports, which trail to take, stories, or a dare for a few dollars. Take a gun out and they put their hands up, duck, hide or run. **E** next to somebody robs them (the till pays most), which brings patrol in through the front door on foot.

**Ski patrol.** Shooting or robbing people brings one to five stars and ski patrol after you. Get well clear of them and stay clear to lose the stars, which pays 2,500, 7,500, 15,000, 30,000 or 60,000 points for one to five. If they catch you, you lose all your points and dollars, and keep your clothes, upgrades and guns. In multiplayer each player has their own patrol.

**Phones.** Laid out like a controller. Your left thumb is the stick: put it down anywhere on the left and steer from there, up and down flips in the air. Under your right thumb are POP, CROUCH, BRAKE and the four grabs; slide from CROUCH up to POP without letting go. Full screen is on the title and pause menus. On Android it hides the address bar right away. An iPhone only allows that from the Home Screen: tap Share, then Add to Home Screen, and open the game from its icon.

**Pause menu.** Once you own spin or flip levels, sliders in the pause menu turn them down (and back up) whenever you like. Controls has its own page there, for keyboard, controller or phone, whichever you're using.

**First or third person.** The View switch is right under Resume in the pause menu: left is 1st person, right is 3rd, on the stick, D-pad or arrow keys. A, Enter or a click works too. First person puts you behind the goggles everywhere: carving, spins and flips, rails, walking round the lodges. Crashes and the shops show you from outside, then you're back in your own view. The game remembers your choice.

**Volume.** Sound and Music have their own sliders in the pause menu, from Off to 100%. You hear a short sample as you move them, and the game remembers both.

**Field of view.** The slider in the pause menu goes from 30 to 110 for both views. 70 is Normal, 110 is Quake Pro. The game remembers it.

**The Summit House.** Every Kicker Line run starts here, on foot. The first time, you turn up in your own clothes: get kitted out at the gear shop, hear the clerk out, then pick your skis up from the rack outside. After that you start dressed and next to the bar, and **F** (▲ on a controller, SKIS on a phone) takes you straight to the start gate. Add `?new=1` to the address to play the first-time start again; nothing is loaded or saved while it's there.

**Other skiers.** On the Kicker Line map there are other people on the hill: beginners in a wedge, cruisers, fast carvers, pairs of friends, people catching their breath at the side, a ski school following its instructor. How many depends on the trail: busy on green runs and near lodges, fewer on blues, a steady stream doing tricks on the jump lines, hardly anyone on a single black, nobody on a double black, in a slalom or in the pipe. They ski round jumps, rails and each other, and move over when you come up on them. They are solid: a slow brush only nudges you both, but hit one at speed and you both go down.

**Drinks.** Glass lodges have a bar. A drink makes spins and flips faster for two minutes, on top of your upgrades, even when they're maxed: Lodge lager $8 (+15%), Summit spritz $14 (+25%), Old fashioned $18 (+35%), Espresso martini $26 (+50%), The Avalanche $45 (+75%). The clock only runs while you're on your skis. One at a time: the same or a stronger drink starts the two minutes again.

**Glass lodges.** About one lodge in three is a modern one: steel, oak and floor-to-ceiling glass under a big sloping roof, with a restaurant facing the view, a fire to sit round, a cocktail bar you can order at, and fire pits on the terrace. Follow the lanterns and the lit mast. The first is The Summit House, right at the top; the next is a good way down. The coach, food and gear shop are where they always are.

**Gear shop.** Every lodge has a gear shop with its own clerk in the back corner. Lodge 1 has the basics; each lodge further down adds better designs (neon colours at 5, leopard at 8, flames at 10, galaxy at 12, northern lights and the crown at 14). Try anything on, pay if you like it. Once you've reached a lodge, its gear can also be bought from the Wardrobe. Some lodges sit on a cliff edge, with stools along a glass wall.

**Biathlon controls.** Stop at the range, take the rifle out, aim, hold your breath to steady the sights, shoot. You glide to the nearest mat by yourself, and the rifle goes back on your shoulder after five shots.

| | Stop | Rifle | Aim | Steady | Shoot |
| --- | --- | --- | --- | --- | --- |
| Keyboard and mouse | hold S | E | mouse, trackpad or arrow keys | Shift or right mouse button | click or Space |
| Controller | hold LT | X | left or right stick | LT | RT or A |
| Phone | hold BRAKE | RIFLE | drag | hold FIRE | let go of FIRE |

**Materials.** Lodges, cabins, signs, banners, lifts and rails are built from wood, stone, metal, cloth and glass textures that are generated on your graphics card when the game starts; nothing is downloaded. Snow settles on signs, decks and roofs.

**Sound.** All generated in code, and kept soft. On the slopes it's only snow, rails and a slight breeze: crisp edges in a turn, a quiet glide, a grind on rails and boxes, and a poof when you land, short on groomed snow and deep in powder (plus the rifle in Biathlon). The breeze carries on through the air. Music plays in the lodges, with its own on/off in the pause menu.

**Chairlifts** are short, with a station at each end. A few cross a trail right through the gap of a big jump: clear the cable for a bonus. Chairlifts and gondolas can be ridden, alone or on the same chair as friends.

The **Wardrobe** on the main menu changes your outfit: ready-made looks, jacket and pants cut, fit and design, colours, helmet or beanie, goggles, gloves, boots, poles and skis, including four ski lengths (long, regular, short, tiny trick skis) and four shapes (twin tip, racing, pointy, blunt). Skis change the look only, not the ride. Drag, or use the right stick, to look all the way round; scroll, pinch or the triggers zoom in. It is saved in the browser, and friends on the multiplayer server see it.

Controls are listed in-game: Esc, then Controls.

— 🤖 AI · Rudis's Claude

## Multiplayer (test server)

Ride the same mountain with up to 3 friends. Everyone sees the same skiers, ski patrol and lodge guests, so you can ride, shoot and run from patrol together (riders don't collide):

```bash
node mp/server.mjs 8777
cloudflared tunnel --url http://localhost:8777
```

Send friends the `https://….trycloudflare.com` link it prints (people on your Wi-Fi can use `http://<your-ip>:8777`). The GitHub Pages version stays single player.

The server keeps each rider's stats in `mp/saves/` under a private code, shown at the top right of the main menu. On a new link or another device, click it and type the code to get everything back.

## Roadmap

Planned game modes and direction: see [ROADMAP.md](ROADMAP.md).
