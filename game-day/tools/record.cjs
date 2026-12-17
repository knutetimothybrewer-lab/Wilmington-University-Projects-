#!/usr/bin/env node
/* Record the loop as numbered JPEG frames by stepping the scene's clock (no real-time playback needed).
   node tools/record.cjs --fps 60 --size 1920x1080 --out /tmp/frames [--part 1/4] [--page montage --q film --blur 2]
   --blur n blends n moments across a 180-degree shutter into each frame (motion blur; costs n draws a frame).
   Then join with ffmpeg (see README). Several parts can run side by side; each one first steps the 1.5 s before
   its start without drawing, so the Wildcats' follow-through matches across the joins. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..', '..');
const args = {}; process.argv.slice(2).forEach((a, i, all) => { if (a.startsWith('--')) args[a.slice(2)] = all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : true; });
(async () => {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const [w, h] = String(args.size || '1920x1080').split('x').map(Number), fps = +(args.fps || 60), out = args.out || 'frames';
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  page.on('pageerror', e => console.error('page error:', e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/game-day/${args.page || 'scene'}.html?rec&w=${w}&h=${h}&q=${args.q || 'hero'}`);
  await page.waitForFunction(() => (window.__gd && window.__gd.ready) || document.body.dataset.error, null, { timeout: 300000 });
  const LOOP = await page.evaluate(() => window.__gd.LOOP), N = Math.round(LOOP * fps);
  let [k, n] = String(args.part || '1/1').split('/').map(Number), a = Math.floor(N * (k - 1) / n), b = Math.floor(N * k / n);
  if (args.range) [a, b] = String(args.range).split('-').map(Number);   /* --range a-b: only frames a to b-1, e.g. to finish a recording that was cut short */
  fs.mkdirSync(out, { recursive: true });
  await page.evaluate(([a, fps]) => { const g = window.__gd; for (let t = Math.max(0, a / fps - 1.5); t < a / fps - 1e-6; t += 1 / fps) g.probe(t); }, [a, fps]);
  const t0 = Date.now();
  for (let i = a; i < b; i++) {
    const f = path.join(out, `f${String(i).padStart(5, '0')}.jpg`);
    const url = await page.evaluate(([t, n, sh]) => { const g = window.__gd; return (g.shot ? g.shot(t, n, sh) : (g.seek(t), g.renderer.domElement)).toDataURL('image/jpeg', .95); }, [i / fps, +(args.blur || 1), 1 / (2 * fps)]);
    fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
    if ((i - a) % 30 === 0) console.log(`part ${k}/${n}: frame ${i} (${i - a + 1}/${b - a}) ${((Date.now() - t0) / (i - a + 1) / 1000).toFixed(2)} s/frame`);
  }
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
