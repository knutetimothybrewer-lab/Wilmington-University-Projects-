# The Wildcat's Journey (3D course film)

A 3D animated film, a little over two minutes long (2:18), that plays by itself and loops. The WU Wildcat shows up at school like a real student and works through all seven weeks of **AI Literacy for Educators**, one themed world per week, then graduates.

- **Live link (after merge):** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/wildcat-journey/
- No clicking needed. It starts on its own. Optional controls sit in the top right corner: sound, pause, replay, full screen (also M, Space, arrow keys, F).
- It starts silent, because browsers do not let a page play sound by itself. Pressing the speaker button (or M) turns on an original soundtrack: music and sound effects, no words. The picture then keeps step with the sound.
- Real 3D (WebGL, three.js) with lighting, soft shadows, depth of field and bloom. The Wildcat is the course's one shared 3D mascot (`../wildcat-3d/`, modelled on the official WU Wildcat picture): gold fur with real hair strands, the green knit WU sweater, eyes that blink and look around, and squash-and-stretch on every hop. No real brands appear.
- The sets are detailed to match the Wildcat: brick with mortar lines, wood grain, brushed metal, paving, turf and fabric on every surface, polished floors and a lagoon that mirror what stands on them, and dressed backgrounds (a street of houses, a stadium crowd, a city skyline, a launch site).
- Paced for reading: every scene has its own clock, so signs, captions and on-screen words stay up long enough to read. Camera moves are splined and smoothed, and the picture steps down in quality by itself on slower devices instead of stuttering.
- With "reduce motion" turned on it does not autoplay. It shows the graduation scene with a play button.
- No tracking. Only external request: Google Fonts.
- Between scenes a card names the week and what students learn in it ("Week 1: How large language models work"), held for two seconds.

## The story

| Time | Scene | What happens |
|---|---|---|
| 0:00 | Day one | The bus pulls away, the Wildcat walks up to the school, waves, and walks through the doors into the lobby |
| 0:15 | The hallway | Seven classroom doors, one for each week |
| 0:24 | Week 1: how large language models work | Types "Once upon a ____", the words fly to a data center, and "time" comes back as the most likely next word |
| 0:38 | Week 2: writing strong prompts and grounding them | Coach Wildcat draws up the play (Context, Role, Ask, Format, Test), then kicks it through the uprights |
| 0:52 | Week 3: building classroom materials with AI | A materials kit is stacked brick by brick: reading, worksheet, slides and data table drop into place, and the Wildcat swings the last one, activity, low and throws it onto the top in one smooth arc |
| 1:05 | Week 4: adapting lessons for every learner | Tunes one car for every learner: accommodate (same goal, a new way in) and modify (a goal that fits the learner). The hood shuts, the roller door opens and the car speeds off into the neon street |
| 1:17 | Week 5: feedback, grading and AI detectors | Fights through a very heavy back squat while a second Wildcat coaches. The Detect-O-Meter flashes "AI DETECTED: 100%"; the Wildcat finishes the rep and it changes to "100% AUTHENTIC" |
| 1:31 | Week 6: AI-resistant and AI-supported assignments | The camera follows the crane's last beam, labelled "the thinking", down to the Wildcat, who signals it into place |
| 1:45 | Week 7: your capstone lesson, ready to launch | Counts down and launches the capstone lesson |
| 1:59 | Graduation day | Out the school doors in a cap with a diploma, seven week badges, cap toss, fireworks |

## Paste into Canvas (HTML editor)

```html
<p><iframe src="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/wildcat-journey/" width="960" height="540" style="border: 0; max-width: 100%; aspect-ratio: 16 / 9;" title="The Wildcat's Journey: a 3D animated tour of AI Literacy for Educators" allowfullscreen></iframe></p>
<p><a href="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/wildcat-journey/" target="_blank" rel="noopener">Open The Wildcat's Journey in a new tab</a></p>
```

## Files

- `index.html`: the page, captions and on-screen text.
- `app.js`: the built film (three.js is bundled in, so nothing else loads).
- `poster.jpg`: the still shown while it loads.
- `soundtrack.mp3`: the music and sound effects, exactly as long as the film. The page asks for it only when a viewer turns the sound on.
- `sound/`: the soundtrack's source. It is written as code: `synth.py` (instruments and drums), `sfx.py` (sound effects), `score.py` (the music and where every sound goes), `master.py` (final loudness), `timeline.py` and `timeline.json` (the film's timing).
- `src/`: the source. `cat.js` passes on the shared Wildcat from `../wildcat-3d/src/` (a jointed 3D model with arm reach, fingers and thumbs, fur and its own secondary motion; the film uses its athlete build), `kit.js` the shared building blocks, `main.js` the player, and `sets/` holds one file per scene.

## Rebuild after changing anything in `src/`

```
cd wildcat-journey
npm install
npm run build
```

Add `?t=42` to the address to open the film paused at 42 seconds, and `?only=w3` to load a single scene (ids: arrive, hall, w1 to w7, grad, and start: the looping scene behind the homepage start page in `../journey-start/`).

## The Wildcat in the film

Since the fifth cut the film uses the shared model in place of its own earlier mascot. Three things keep him looking right in every scene:

- **Gold.** Fur lights up differently in every set, so each shot carries a coat gain (`coat: [r, g, b]` in a set's `ENV`, or `f.coat` for a light that changes) that was tuned on rendered frames until the lit fur measured the official gold. After relighting a set, measure again on a still; do not trust the numbers in the code.
- **Face.** `mood` is friendly for teaching moments and sterner only while he strains, as in the Week 5 squat.
- **From behind.** In the shots where he walks away from the camera his tail is held low and swishes (`p.tail`), because a tail tip that points at the camera reads as a dark spot on him.

## Sets and surfaces

Everything a scene is built from comes out of `src/kit.js`.

- `mat(color, { t: 'brick', ts: 1.2 })` makes a material with surface detail. `t` names the surface: grain, stucco, brick, paver, block, wood, concrete, asphalt, shingle, siding, metal, plastic, tile, dirt, fabric, leaf, bark, turf, rubber, chalk, wet, water or flake (car paint). `ts` is the size of the pattern and `tk` its strength. The detail textures are drawn once on the graphics card when the page loads; no image files are downloaded. A plain matte material gets a faint grain by itself; `t: 0` turns that off.
- `glossy(material, {...})` makes a floor that mirrors the scene, and the scene description then carries `mirror: { y: height of the floor }`. The hallway, the Week 1 classroom, the Week 4 garage and the Week 7 lagoon use it. Set `userData.noMirror = true` on anything that should not appear in the reflection.
- `sign(lines, width, height, options)` makes a lettered sign. In its options `r` is the roughness when it is a number and the sign's rotation when it is a list (then `r2` is the roughness).
- The Week 4 car has a real engine bay: the body shell is cut away inside a box that travels with the car (material clipping planes, updated every frame in `clip()`), so the engine sits below the hood and the hood shuts over it.
- `src/main.js` ends its drawing with a small "safety net" pass that blanks any pixel that is not a finite number, so one bad value can never bloom into a white blob.

Before recording a new cut, check two things by measurement and not only by eye: that no moving prop passes through the Wildcat or the set (test every frame, including what the camera cannot see), and that no scene has blown-out pixels.

## Pacing

Each scene file sets its own `clock`, a list of `[story time, pace]` steps (pace 1.5 means that stretch plays at two thirds speed). To give a sign more reading time, raise the pace for that stretch; the action and camera stay in step because they follow story time. A plain number in front of the steps is a pause before the story starts, so the scene does not begin while the week card still covers it.

The week cards are the wipes between scenes (`WIPE` in `src/main.js`): three seconds, of which the card stands still for two. Their words come from `WEEKS[].learn` in `src/sets/index.js`.

## Sound

The soundtrack is original and made entirely by code: no samples, no recordings, nothing licensed. Each scene has a short cue in its own style, all built on one eight-bar tune that opens the film and returns in full at graduation. Every cue sits on a beat grid pinned to the film's clock, so the hits land on the picture.

After any change to the film's timing, rebuild it:

1. Open the page with `?t=0`, and in the browser console run `copy(JSON.stringify({total: __wj.total, wipe: __wj.wipe, scenes: __wj.scenes}))`. Paste the result into `sound/timeline.json`.
2. If a story beat moved inside a scene (not just the pacing), update its story time in `EVENTS` in `sound/timeline.py`.
3. Run the three steps below. They need Python with numpy, and ffmpeg.

```
python3 sound/score.py      # writes sound/out/film.wav (ends on the last chord) and mix.wav (loops with the page)
python3 sound/master.py     # brings both to about -16 LUFS: film-master.wav and master.wav
ffmpeg -i sound/out/master.wav -c:a libmp3lame -b:a 160k -id3v2_version 0 -map_metadata -1 soundtrack.mp3
```

## Making the video file

The film is a pure function of time, so `window.__wj.seek(seconds)` draws any moment exactly. The MP4 is made by stepping that clock 60 times per second of film in headless Chromium, saving each frame, and joining the frames with ffmpeg, with `sound/out/film-master.wav` as the sound. Nothing is screen-recorded, so the video never drops a frame. The video files are not kept in this repository because the full HD one is larger than GitHub allows.

The Wildcat and the camera have a little spring in them, so a recorder that starts in the middle of the film first steps through the ten seconds before it with `window.__wj.probe(seconds)`, which moves everything without drawing. Setting `window.__wj.dev.skipCovered = true` skips the 3D drawing while a week card hides the whole picture (the saved frames are identical); the live page never does this. On a machine with no graphics card a full HD frame takes about five and a half seconds now that the Wildcat has real fur (seven and a half in Week 5, with two Wildcats on screen), so the whole film (8,181 frames) takes four parallel recorders about two and three-quarter hours. Record from a copy of this folder, so that a rebuild in the middle cannot change the picture half way through.

Within one loaded page a frame comes out the same whatever was drawn before it, byte for byte. Two separately loaded pages differ very slightly in the fine grain of the shading (about half the pixels by one to three levels out of 255, and nothing moves), so where one recorder's frames meet the next one's there is a faint change of grain. Measured on the finished videos it does not show: the step across such a join is the same size as the steps beside it. The film's nine real camera cuts are frames 345, 618, 1095, 2684, 2825, 5027, 5135, 7458 and 7818; the 720p copy blends frames in pairs everywhere except across those.
