# The Wildcat's Journey (3D course film)

A 3D animated film, about two and a half minutes long (2:32), that plays by itself and loops. The WU Wildcat shows up at school like a real student and works through all seven weeks of **AI Literacy for Educators**, one themed world per week, then graduates.

- **Live link (after merge):** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/wildcat-journey/
- No clicking needed. It starts on its own. Optional controls appear on hover: pause, replay, full screen (also Space, arrow keys, F).
- Real 3D (WebGL, three.js) with lighting, soft shadows, depth of field and bloom. The Wildcat has plush fur, a fleece sweater, eyes that blink and look around, and squash-and-stretch on every hop. Original art only: the Wildcat is an original model in school colors, not the official logo, and no real brands appear.
- Paced for reading: every scene has its own clock, so signs, captions and on-screen words stay up long enough to read. Camera moves are splined and smoothed, and the picture steps down in quality by itself on slower devices instead of stuttering.
- With "reduce motion" turned on it does not autoplay. It shows the graduation scene with a play button.
- No sound, no tracking. Only external request: Google Fonts.

## The story

| Time | Scene | What happens |
|---|---|---|
| 0:00 | Day one | The bus pulls away, the Wildcat walks up to the school, waves and heads inside |
| 0:16 | The hallway | Seven classroom doors, one for each week |
| 0:25 | Week 1, From Rules to Language | Types "Once upon a ____", the words fly to a data center, and "time" comes back as the most likely next word |
| 0:40 | Week 2, The Game Plan | Coach Wildcat draws up the play (Context, Role, Ask, Format, Test), then kicks it through the uprights |
| 0:56 | Week 3, The Build Yard | Stacks a materials kit brick by brick: reading, worksheet, slides, data table, activity |
| 1:10 | Week 4, The Custom Garage | Tunes one car for every learner: accommodate (same goal, a new way in) and modify (a goal that fits the learner) |
| 1:24 | Week 5, The Swole Academy | Works out while the Detect-O-Meter 9000 flags a real student's essay, then admits a false alarm |
| 1:40 | Week 6, The Skyline Job | The camera follows the crane's last beam, labelled "the thinking", down to the Wildcat, who signals it into place |
| 1:56 | Week 7, Go for Launch | Counts down and launches the capstone lesson |
| 2:12 | Graduation day | Out the school doors in a cap with a diploma, seven week badges, cap toss, fireworks |

## Paste into Canvas (HTML editor)

```html
<p><iframe src="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/wildcat-journey/" width="960" height="540" style="border: 0; max-width: 100%; aspect-ratio: 16 / 9;" title="The Wildcat's Journey: a 3D animated tour of AI Literacy for Educators" allowfullscreen></iframe></p>
<p><a href="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/wildcat-journey/" target="_blank" rel="noopener">Open The Wildcat's Journey in a new tab</a></p>
```

## Files

- `index.html`: the page, captions and on-screen text.
- `app.js`: the built film (three.js is bundled in, so nothing else loads).
- `poster.jpg`: the still shown while it loads.
- `src/`: the source. `cat.js` is the Wildcat (a jointed 3D model with arm reach, fingers and thumbs, shell fur and its own secondary motion), `kit.js` the shared building blocks, `main.js` the player, and `sets/` holds one file per scene.

## Rebuild after changing anything in `src/`

```
cd wildcat-journey
npm install
npm run build
```

Add `?t=42` to the address to open the film paused at 42 seconds, and `?only=w3` to load a single scene (ids: arrive, hall, w1 to w7, grad).

## Pacing

Each scene file sets its own `clock`, a list of `[story time, pace]` steps (pace 1.5 means that stretch plays at two thirds speed). To give a sign more reading time, raise the pace for that stretch; the action and camera stay in step because they follow story time.

## Making the video file

The film is a pure function of time, so `window.__wj.seek(seconds)` draws any moment exactly. The MP4 is made by stepping that clock 60 times per second of film in headless Chromium, saving each frame, and joining the frames with ffmpeg. Nothing is screen-recorded, so the video never drops a frame.
