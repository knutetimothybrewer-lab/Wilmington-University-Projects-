#!/usr/bin/env node
/* Make still pictures of the Wildcat from the command line.

   node tools/render.cjs --pose wave --view threeq --size 2160x2160 --out renders/wave.png
   node tools/render.cjs --set library            (re-makes every picture in renders/)

   --pose      stand wave cheer thumbsUp hips present point think flex roar mascot walk
   --view      full front threeq side back bust face low     or  --cam az,el,dist,atX,atY,atZ
   --size      WIDTHxHEIGHT in pixels (default 2160x2160)
   --wear      comma list: backpack gradcap headset hardhat vest headband cap whistle
   --mood      -1 friendly .. 1 game face      --jaw 0 closed .. 1 full roar      --look x,y (eyes)
   --backdrop  none (see-through, the default) green light gold night
   --q         hero (default) film lite        --ss 2 (supersampling)       --t seconds into the pose
   --build     athlete = the banner's and the film's Wildcat (V-shaped torso, sweater cut at the waist); leave out for the standard build
   --jpeg .9   save a JPEG instead of a PNG

   Needs Playwright with Chromium (already present in Claude's cloud sessions) and a built app.js (npm run build). */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const args = {}; process.argv.slice(2).forEach((a, i, all) => { if (a.startsWith('--')) args[a.slice(2)] = all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : true; });

const LIBRARY = [
  ['stand', 'threeq'], ['stand', 'front'], ['wave', 'front'], ['cheer', 'threeq'], ['thumbsUp', 'bust'], ['hips', 'low'], ['present', 'front'],
  ['point', 'front'], ['think', 'bust'], ['flex', 'front'], ['roar', 'bust'], ['walk', 'side', .3], ['stand', 'face'], ['stand', 'back'], ['mascot', 'front'], ['mascot', 'bust'],
].map(([pose, view, t]) => ({ pose, view, t, out: `renders/wildcat-${pose}-${view}.png`, size: view === 'face' || view === 'bust' ? '2400x2400' : pose === 'present' || pose === 'point' ? '2600x2600' : '2000x2600' }));

function job(a) {
  const [w, h] = String(a.size || '2160x2160').split('x').map(Number), o = { pose: a.pose || 'stand', view: a.view || 'threeq', width: w, height: h, ss: +(a.ss || 2), backdrop: a.backdrop || 'none' };
  if (a.cam) { const c = String(a.cam).split(',').map(Number); o.cam = { az: c[0], el: c[1], dist: c[2], at: [c[3] ?? 0, c[4] ?? .98, c[5] ?? 0] }; }
  if (a.wear) o.wear = String(a.wear).split(',');
  if (a.mood !== undefined) o.mood = +a.mood; if (a.jaw !== undefined) o.jaw = +a.jaw; if (a.t !== undefined) o.t = +a.t;
  if (a.look) o.look = String(a.look).split(',').map(Number); if (a.hat) o.hat = parseInt(a.hat, 16);
  if (a.jpeg) o.jpeg = +a.jpeg || .92;
  return { o, out: a.out || `wildcat-${o.pose}-${o.view}.${a.jpeg ? 'jpg' : 'png'}` };
}

(async () => {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('page error:', e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/index.html?shot&q=${args.q || 'hero'}${args.build ? '&build=' + args.build : ''}`);
  await page.waitForFunction(() => window.__cat, null, { timeout: 180000 });
  let jobs = args.set === 'library' ? LIBRARY.map(j => job({ ...args, ...j })) : [job(args)];
  if (args.part) { const [k, n] = String(args.part).split('/').map(Number); jobs = jobs.filter((_, i) => i % n === k - 1); }   /* --part 2/3: share the library between three runs */
  for (const j of jobs) {
    const t = Date.now(), url = await page.evaluate(o => window.__cat.shot(o), j.o), file = path.resolve(process.cwd(), j.out);
    fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
    console.log(`${j.out}  ${j.o.width}x${j.o.height}  ${((Date.now() - t) / 1000).toFixed(1)} s`);
  }
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
