# Inside the Machine: a 3D lab on how a language model works

An interactive 3D Digital Learning Module for *AI Literacy for Educators*. Students ride one prompt
through five connected rooms with the WU Wildcat, try each machine themselves, and finish with a
completion certificate to submit in Canvas.

Live page (after this folder is on `main`):
https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/llm-lab/

## The five rooms

| Room | What students do | The idea it teaches |
| --- | --- | --- |
| 01 Token Factory | Type a sentence and watch it get chopped and stamped | Text becomes numbered pieces (tokens); long or rare words split |
| 02 Meaning Galaxy | Click word stars, measure two words, launch a new word | Each token gets a position; near in space means near in meaning |
| 03 Attention Web | Click a word to see what it looks at; change the ending | Every word weighs every other word; one changed word re-aims "it" |
| 04 Prediction Tower | Write the answer one word at a time; change the temperature | Every layer runs attention again; the model scores every word, picks one, adds it and loops |
| 05 Training Vault | Run training, find the gaps, the lopsided shelves and the cutoff door | Dials were set by guess, check, adjust; the data has gaps, bias and a cutoff |

One prompt travels the whole way: **"The puppy dropped the ball because it was tired."** It is chopped in
Room 01, its words sit on the map in Room 02, they look at each other in Room 03, and the tower in Room 04
writes a five-word answer to it, one word per trip up the tower (for example "So it took a nap."). The
prompt is `PROMPT` in `src/kit.js`; the answer words and their odds are `STEPS` in `src/rooms/tower.js`.
The odds and attention weights are hand-made for teaching, not taken from a real model.

## Looks

The lab can wear different looks. The lesson, missions, progress and certificate are the same in every look.
Students pick one on the start card or with the **Look** button (top right); the browser remembers it.

| Look | Link | What changes |
| --- | --- | --- |
| Blue Lab (default) | `?look=lab` | The original dark blue lab on a circuit-board plain: traces with running pulses, cooling units, text silos, a compute hall wired to every room, service drones and a far skyline |
| Santa's Workshop | `?look=santa` | Pine and wood rooms, red and gold accents, falling snow, lights, presents, candy-cane pipes, elves at work, Santa in his sleigh with the reindeer team, a toy train round the tree, snowmen, lantern posts, wreaths and icicles, and a North Pole landscape with a moon and moving northern lights |
| Simple Sketch | `?look=sketch` | A pen drawing on warm paper for people who are new to AI: ink outlines, one orange accent, one room on screen at a time, larger plain text, and only the panels a first visit needs (the rest are under **More details**) |

A look is a palette (`C`, `CSS`, `SET` in `src/kit.js`), a block of colour variables in `lab.css`
(`html[data-look="..."]`) and its own surroundings and props (`src/detail.js` for the Blue Lab; `src/santa.js`,
`src/northpole.js` and `src/yule.js` for Santa's Workshop). To add one, add it to `LOOKS` in `src/kit.js` and
follow the `SANTA` checks. Props with many still parts should be fused (`weld` in `src/detail.js`, `fuse` in
`src/northpole.js`) so they cost a few draw calls, and nothing that is lit should be true white: it blooms.

**Zoom out** (top right, or the `0` / `Esc` key) shows the whole machine: layer toggles, an exploded
view slider, a machine speed slider and a room picker. Drag to look around, scroll or pinch to zoom.

Rules the module follows:

- **No skipping.** Rooms unlock in order, and the guide's last button stays locked until that room's mission is done.
- **Certificate reminders.** A start pop-up on every visit says the module ends with a certificate. When all five
  rooms are done, a pop-up asks for the student's name and offers a big download button, and a download
  button stays in the bottom right corner. The certificate shows "5 of 5 rooms completed".
- **Full screen** button is always in the top right. In a small window (such as a Canvas page) the start
  button opens the lab in full screen so the labels are easy to read.
- Progress is saved in the browser (`localStorage`), so a student can come back later on the same device.

This is a simplified teaching model. The token IDs, word positions, attention weights and next-word odds are
hand-made examples that behave like the real thing, not output from a real model. The footer says so.

## Put it in Canvas

Paste this in the Canvas HTML editor (the `</>` button):

```html
<p><iframe src="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/llm-lab/" width="960" height="540" style="border: 0; max-width: 100%; aspect-ratio: 16 / 9;" title="Inside the Machine: a 3D Digital Learning Module on how a language model works" allow="fullscreen" allowfullscreen></iframe></p>
<p><a href="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/llm-lab/" target="_blank" rel="noopener">Open the Inside the Machine Digital Learning Module in a new tab</a></p>
```

## Handy links

- `?preview` opens every room in any order (for instructors). The certificate still needs all five missions done.
- `?view=tower` opens straight into a room (`tokens`, `galaxy`, `attention`, `tower`, `training`); locked rooms still need the ones before them.
- `?q=0` to `?q=4` forces a picture quality step (0 is the best). Without it the lab starts high and steps down by itself on slower computers.

## How it is built

Real 3D in the browser with [three.js](https://threejs.org) 0.187, bundled by esbuild into `app.js`. Fonts are
in `fonts/` (Space Grotesk, JetBrains Mono, Anton; all open licences), so the page loads nothing from other sites.

```
index.html      the page: HUD skeleton, start and certificate pop-ups
lab.css         the HUD look (sizes follow the 16:9 stage)
app.js          the built bundle (do not edit by hand)
src/main.js     engine: renderer, camera rig, progress, HUD shell, certificate pop-up
src/world.js    the whole machine: room row, data line, training links, ride rail, pod
src/rooms/      one file per room (tokens, galaxy, attention, tower, training)
src/parts.js    shared machine parts (robot arms, screens, gauges, pipes, signs)
src/hud.js      HUD building blocks (panels, meters, sliders, chips)
src/cert.js     draws the certificate PNG
src/cat.js      passes on the shared Wildcat from ../wildcat-3d (the model matched to the official mascot)
src/kit.js      materials, shapes and small maths helpers
src/detail.js   finishing detail: sparks, light beams, and the Blue Lab's surroundings
src/sketch.js   the Simple Sketch look: ink outlines and the paper ground
src/santa.js, src/northpole.js, src/yule.js   the Santa's Workshop look
```

Rebuild after changing anything in `src/`:

```
cd llm-lab
npm install
npm run build
```

For stills and tests, `?shot` stops the draw loop and `window.__lab` lets a script step the clock:
`__lab.still('tower', 6)` opens a room, runs six seconds and draws one frame.
