# The Wildcat's Journey (3D course film)

A 3D animated film, a little over two minutes long (2:18), that plays by itself and loops. The WU Wildcat shows up at school like a real student and works through all seven weeks of **AI Literacy for Educators**, one themed world per week, then graduates.

- **Live link (after merge):** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/wildcat-journey/
- No clicking needed. It starts on its own. Optional controls sit in the top right corner: sound, pause, replay, full screen (also M, Space, arrow keys, F).
- It starts silent, because browsers do not let a page play sound by itself. Pressing the speaker button (or M) turns on an original soundtrack: music and sound effects, no words. The picture then keeps step with the sound.
- Real 3D (WebGL, three.js) with lighting, soft shadows, depth of field and bloom. The Wildcat has plush fur, a fleece sweater, eyes that blink and look around, and squash-and-stretch on every hop. Original art only: the Wildcat is an original model in school colors, not the official logo, and no real brands appear.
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
| 0:52 | Week 3: building classroom materials with AI | Stacks a materials kit brick by brick: reading, worksheet, slides, data table, activity |
| 1:05 | Week 4: adapting lessons for every learner | Tunes one car for every learner: accommodate (same goal, a new way in) and modify (a goal that fits the learner) |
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
- `src/`: the source. `cat.js` is the Wildcat (a jointed 3D model with arm reach, fingers and thumbs, shell fur and its own secondary motion), `kit.js` the shared building blocks, `main.js` the player, and `sets/` holds one file per scene.

## Rebuild after changing anything in `src/`

```
cd wildcat-journey
npm install
npm run build
```

Add `?t=42` to the address to open the film paused at 42 seconds, and `?only=w3` to load a single scene (ids: arrive, hall, w1 to w7, grad).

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
