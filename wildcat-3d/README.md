# The WU Wildcat, in 3D

The one shared mascot model for **AI Literacy for Educators**. Every course scene, film, banner and picture should use
this Wildcat, so the character looks the same everywhere.

Live page after merge: https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/wildcat-3d/

A 3D sculpt modelled on the official Wilmington University Wildcat mascot picture Knute supplied (the official picture
itself is not in this folder): gold fur in the official gold, big black-lined ears, a jagged cheek ruff, small green eyes
under a heavy dark lid line and scowling brows, a wide grey nose, pale whisker pads with dots, a big open mouth with four
fangs, a broad chest and thick arms in a green knit sweater with a rolled collar, ribbed cuffs and hem, and white WU
letters stacked on a slant. Paws have four fingers, a thumb on the correct side, claws and pads. The `mascot` pose is
the stance of the official picture: one paw on the hip, the other fist forward, head turned, roaring.

## What is in this folder

| File | What it is |
| --- | --- |
| `index.html` + `app.js` | The model studio page: turn the Wildcat, pick a pose, face, outfit and background, save a picture up to 8K. |
| `example.html` | The shortest possible page that puts the Wildcat in a scene (one script tag). |
| `src/wildcat.js` | The model: `Wildcat` class, the pose function, outfits, and pose pieces (`stand`, `walk`, `stroll`, `jump`, `mix`, `ARM`). |
| `src/poses.js` | Named poses: stand, wave, cheer, thumbsUp, hips, present, point, think, flex, roar, mascot, walk. |
| `src/athlete.js` | The athlete build: a V-shaped torso, a sweater cut at the waist with its own ribbed band, and gold fur hips. |
| `src/sculpt.js` | The sculpting tool: soft blends of simple solids, skinned with a smooth mesh (head, ears, jaw, nose, body, paws, feet). |
| `src/fur.js` | The coat: an undercoat of thin shells plus real guard-hair strands grown in clumps, painted and combed per point. |
| `src/studio.js` | Lights, soft shadows, camera views, and `still()` for very large cut-out pictures. |
| `src/kit.js` | Small helpers (maths, materials, mesh builders, textures). |
| `src/viewer.js` | The studio page, and `window.WildcatKit` for plain pages. |
| `tools/render.cjs` | Makes still pictures from the command line. |

Rebuild after any change to `src/`: `npm install && npm run build` (three.js 0.187 bundled by esbuild into `app.js`).

## Three ways to use the Wildcat

### 1. A still picture (banners, slides, readings, Canvas pages)

```
cd wildcat-3d && npm install && npm run build
node tools/render.cjs --pose wave --view front --size 2000x2600 --out wave.png
node tools/render.cjs --pose thumbsUp --view bust --wear gradcap --backdrop green --size 3840x2160 --jpeg .92 --out poster.jpg
```

Pictures are see-through PNGs by default, with the soft floor shadow kept, so they drop onto any background.
`--set library` re-makes the standard set. All options are listed at the top of `tools/render.cjs`.
Or open the studio page and press **Save this picture**.

### 2. A plain web page (no build step)

```html
<script src="../wildcat-3d/app.js"></script>
<script>
  const { THREE, Wildcat, POSES, makeRenderer, studio, aim, furView } = WildcatKit;
  // see example.html for the 20 lines that follow
</script>
```

### 3. A bundled 3D build (films, labs, walkthrough scenes)

```js
import { Wildcat, stand, walk, stroll, jump, mix, ARM } from '../../wildcat-3d/src/wildcat.js';
import { POSES } from '../../wildcat-3d/src/poses.js';
import { furView } from '../../wildcat-3d/src/fur.js';
```

Add `--alias:three=./node_modules/three` to that project's esbuild command, so the page carries one copy of three.js.
Call `furView(renderer)` after every resize (and before a still): it keeps hairs from getting thinner than a pixel.
The fur uses alpha-to-coverage, so draw it into an antialiased canvas or a render target with `samples: 4`.

The class keeps the same calls as the earlier `cat.js` used by the Wildcat film and the Inside the Machine lab
(`pose`, `wear`, `hold`, `setCurl`, `wristFor`, `gripPos`, `furLod`), so those can switch to this model by changing the import.

## The model in brief

```js
const cat = new Wildcat({ quality: 'film' });   // 'hero' close-ups and stills · 'film' animation · 'lite' small or many
scene.add(cat.root);                            // faces +Z, feet at y = 0, about 1.95 units tall
cat.wear(['backpack', 'gradcap']);              // backpack gradcap headset hardhat vest headband cap whistle
cat.pose({ ...POSES.wave(t), t, pos: [0, 0, 0], face: 0 });
```

`pose()` takes: `pos`, `face` (heading), `bob`, `lean`, `head`, `look` (eyes), `jaw` (0 closed smile to 1 full roar),
`mood` (-1 friendly to 1 game face), `blink`, `legL/legR` or planted `footL/footR`, `armL/armR` (`to` target, `pole`,
`thumb`, `curl` 0 open paw to 1 fist), and `still: true` for a picture (no automatic blink or darting eyes).
An arm can also take `palm: true` (`to` is where the centre of the palm goes, not the wrist, for holding something
between the paws) and `now: true` (be there on this very frame, with no smoothing, for a paw that rides on a moving thing).
A second Wildcat can dress differently: `new Wildcat({ sweater: 0xffffff, chest: 'COACH', chestFg: '#0b5a2b' })`.
`chestSize` sets the letter height of such a word (230 unless given), and `ribHem` gives the hem band its own
colours, apart from the collar and cuffs (`rib`).

**Two builds.** `new Wildcat({ build: 'athlete' })` is the Wildcat of the homepage banner, the course film and the film's
start page: a broad chest and shoulders over a narrow waist, in a sweater that stops at the waist like a shirt and sits
outside his legs, with gold fur hips below. Leave `build` out for the standard build. For pictures: `--build athlete`.

**Loops and the tail.** `pose({ loop: 10 })` makes his breathing, sway, tail, blinks and glances repeat exactly every
10 seconds, for a picture that loops without a jump. `tail: [side, lift]` (radians) swings the whole tail to one side and
raises or lowers it, and `wag` scales its sway. From behind, hold the tail low and let it swish (`tail: [Math.sin(t * 3.4) * .6, -.5]`):
a tail tip that points at the camera reads as a dark spot on him.

**The backpack.** Each shoulder strap is one loop round the shoulder, like an armhole: over the shoulder beside the collar,
straight down the front, behind the arm and round his side to the foot of the pack, with a small gold slider buckle on the
front of the shoulder. Seen from the front a strap is a straight band; it must never turn a corner on his chest.

| Quality | Guard hairs | Triangles | Use |
| --- | --- | --- | --- |
| hero | about 140,000 | about 3.7 million | close-ups and stills |
| film | about 70,000 | about 1.6 million | full-body animation |
| lite | none (undercoat only) | under 1 million | small on screen, or several Wildcats |

In a dark or tinted scene the gold fur can read as orange. `cat.coatGain(1.3)` brightens the whole coat, and
`cat.coatGain([r, g, b])` tints it as well (the Inside the Machine lab uses `[1.28, 1.52, 1.1]`). Check the result on a
still: too much lift makes the fur glow where a scene has bloom.

## House rules for the Wildcat (from Knute's reviews)

- The look follows the official mascot picture. `mood` runs from -1 (friendly: open eyes, relaxed brows) to 1 (the
  official scowl); `jaw` from 0 (closed, fang tips showing) to 1 (full roar). The `mascot` pose uses the official face.
- Every paw shows a real thumb in the right place, with fingers, knuckles and claws.
- The head is big: put props beside it, never over it. A yellow hard hat vanishes on gold fur, so use white or red.
- Check the backpack with one arm raised and from behind: the straps should read as loops round his shoulders.
- No real brands or trademarks in scenes. The Wildcat and the WU letters are the university's own mascot, used for its own course.

## Checked and not checked

Checked in headless Chromium (software graphics): every pose, outfit, view and quality level renders; stills up to
3840 x 2160 at 2x supersampling; the studio page's buttons; bundling into another project with one copy of three.js.
Not checked yet: speed on a real graphics card, phones, Safari.
