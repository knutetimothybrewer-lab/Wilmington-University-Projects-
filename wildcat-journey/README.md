# The Wildcat's Journey (3D course film)

A 93-second 3D animated film that plays by itself and loops. The WU Wildcat shows up at school like a real student and works through all seven weeks of **AI Literacy for Educators**, one themed world per week, then graduates.

- **Live link (after merge):** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/wildcat-journey/
- No clicking needed. It starts on its own. Optional controls appear on hover: pause, replay, full screen (also Space, arrow keys, F).
- Real 3D (WebGL, three.js) with lighting, shadows and bloom. Original art only: the Wildcat is an original model in school colors, not the official logo, and no real brands appear.
- With "reduce motion" turned on it does not autoplay. It shows the graduation scene with a play button.
- No sound, no tracking. Only external request: Google Fonts.

## The story

| Time | Scene | What happens |
|---|---|---|
| 0:00 | Day one | The bus pulls away, the Wildcat walks up to the school, waves and heads inside |
| 0:10 | The hallway | Seven classroom doors, one for each week |
| 0:16 | Week 1, From Rules to Language | Types "Once upon a ____", the words fly to a data center, and "time" comes back as the most likely next word |
| 0:25 | Week 2, The Game Plan | Coach Wildcat draws up the play (Context, Role, Ask, Format, Test), then kicks it through the uprights |
| 0:35 | Week 3, The Build Yard | Stacks a materials kit brick by brick: reading, worksheet, slides, data table, activity |
| 0:43 | Week 4, The Custom Garage | Tunes one car for every learner: accommodate (same goal, a new way in) and modify (a goal that fits the learner) |
| 0:52 | Week 5, The Swole Academy | Works out while the Detect-O-Meter 9000 flags a real student's essay, then admits a false alarm |
| 1:01 | Week 6, The Skyline Job | Signals the crane to set the last beam, labelled "the thinking" |
| 1:10 | Week 7, Go for Launch | Counts down and launches the capstone lesson |
| 1:21 | Graduation day | Out the school doors in a cap with a diploma, seven week badges, fireworks, cap toss |

## Paste into Canvas (HTML editor)

```html
<p><iframe src="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/wildcat-journey/" width="960" height="540" style="border: 0; max-width: 100%; aspect-ratio: 16 / 9;" title="The Wildcat's Journey: a 3D animated tour of AI Literacy for Educators" allowfullscreen></iframe></p>
<p><a href="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/wildcat-journey/" target="_blank" rel="noopener">Open The Wildcat's Journey in a new tab</a></p>
```

## Files

- `index.html`: the page, captions and on-screen text.
- `app.js`: the built film (three.js is bundled in, so nothing else loads).
- `poster.jpg`: the still shown while it loads.
- `src/`: the source. `cat.js` is the Wildcat (a jointed 3D model with arm reach, fingers and thumbs), `kit.js` the shared building blocks, `main.js` the player, and `sets/` holds one file per scene.

## Rebuild after changing anything in `src/`

```
cd wildcat-journey
npm install
npm run build
```

Add `?t=42` to the address to open the film paused at 42 seconds, and `?only=w3` to load a single scene (ids: arrive, hall, w1 to w7, grad).
