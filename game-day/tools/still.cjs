#!/usr/bin/env node
/* Draw single moments of the scene to JPEG files.  node tools/still.cjs --t 3,7.5,10 --size 1920x1080 --out /tmp/stills [--q film] [--page montage] [--blur 2]
   --blur n blends n moments across the shutter (motion blur), as the recorder does. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..', '..');
const args = {}; process.argv.slice(2).forEach((a, i, all) => { if (a.startsWith('--')) args[a.slice(2)] = all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : true; });
(async () => {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const [w, h] = String(args.size || '1920x1080').split('x').map(Number);
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  page.on('pageerror', e => console.error('page error:', e.message)); page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.error(m.text()); });
  const t0 = Date.now();
  await page.goto(`http://127.0.0.1:${srv.address().port}/game-day/${args.page || 'scene'}.html?rec&w=${w}&h=${h}&q=${args.q || 'hero'}${args.flags ? '&' + args.flags : ''}`);
  await page.waitForFunction(() => (window.__gd && window.__gd.ready) || document.body.dataset.error, null, { timeout: 300000 });
  const err = await page.evaluate(() => document.body.dataset.error); if (err) { console.error(err); process.exit(1); }
  console.log('built in', ((Date.now() - t0) / 1000).toFixed(1), 's');
  fs.mkdirSync(args.out || '.', { recursive: true });
  for (const t of String(args.t || '9').split(',').map(Number)) {
    const s = Date.now();
    const url = await page.evaluate(([t, n]) => { const g = window.__gd; for (let k = Math.max(0, t - 1.5); k < t - 1e-6; k += 1 / 30) g.probe(k); return (g.shot ? g.shot(t, n) : (g.seek(t), g.renderer.domElement)).toDataURL('image/jpeg', .92); }, [t, +(args.blur || 1)]);
    const f = path.join(args.out || '.', `t${t.toFixed(2)}.jpg`); fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
    console.log(f, ((Date.now() - s) / 1000).toFixed(1), 's');
  }
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
