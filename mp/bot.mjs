// Practice bot: joins the multiplayer server like a real player and replays a recorded autopilot run from the top, on a loop.
// Run: node mp/bot.mjs [count=1] [server=ws://localhost:8777/ws]
import fs from 'node:fs';
const path = JSON.parse(fs.readFileSync(new URL('./botpath.json', import.meta.url)));
const count = +process.argv[2] || 1, url = process.argv[3] || 'ws://localhost:8777/ws';
for (let b = 0; b < count; b++) {
  const start = () => {
    const ws = new WebSocket(url);
    let i = b * 225, timer = null;   // extra bots start a few seconds behind
    ws.onopen = () => {
      console.log(`bot ${b + 1} riding`);
      timer = setInterval(() => {
        const [x, y, z, qx, qy, qz, qw] = path[i];
        ws.send(JSON.stringify({ t: 's', p: [x, y, z], q: [qx, qy, qz, qw], v: 1 }));
        i = (i + 1) % path.length;   // at the bottom of the recording: back to the top
      }, 1000 / 15);
    };
    ws.onclose = () => { clearInterval(timer); setTimeout(start, 3000); };
    ws.onerror = () => {};
  };
  start();
}
