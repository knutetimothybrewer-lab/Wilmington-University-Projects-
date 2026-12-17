# Training Montage: the course homepage banner

The banner at the top of the Canvas homepage for **MED 7830: AI Literacy for Educators**. It is a wide 16:9 "movie"
that loops silently (30 seconds): a gritty, warm, film-grain training montage in which the WU Wildcat (the shared 3D
model in `wildcat-3d/`, given a more athletic build for this banner only) trains through the seven weeks of the course,
one discipline per week, with his teammates, his coach, teachers in WU gear and a small AI coach drone cheering him on.
It ends with the WU flag on a summit, his whole team pointing at the viewer (**Click here to see your journey**) and
the camera pulling back over the trail of every place he trained. A click anywhere plays the full Wildcat's Journey
film with sound, full screen where the browser allows it (Esc or "Close film" returns to the banner).

| Week | Training | Caption |
| --- | --- | --- |
| 1 | Sprints on the track in the rain, with a training partner | How LLMs work: build the base |
| 2 | Double-leg takedown on a wrestling dummy: level change, penetration step, drive, slam; he posts up and roars | Strong prompts: technique beats force |
| 3 | Heavy back squats, the bar bending under the plates | Building materials: rep by rep |
| (night) | Studying at his desk by lamplight, rain on the window | |
| 4 | Freestyle laps, splash on every stroke, his crew on the deck | Every learner: adapt to the water |
| 5 | Boxing pad work with the coach, teammates at the ropes | Feedback and grading: listen to the coach |
| 6 | Strict pull-ups in the pines, four teachers in WU gear yelling him up; the last rep grinds and holds | AI-smart assignments: the tools help, you pull your weight |
| 7 | The summit: the flag, the team arrives, Week 1 beside Week 7 in a split screen, everyone points at you, pull back over the cliffs, pines and the trail; the button comes to the middle | Capstone: ready |

Every week has a freeze at the peak of effort that snaps back to speed, a gold "WEEK n ✓" stamp as it ends (Week 7:
"READY"), a tally on the training log board, and the AI coach drone showing a stat (Prompt power +20% and so on).

| File | What it is |
| --- | --- |
| `index.html` | The banner page: the loop video, the course title, the call-to-action button and the film player. |
| `training-montage-loop.mp4` | The 30-second silent loop (1920 x 1080, 30 frames a second, motion blur). It autoplays muted. |
| `poster.jpg` | The still shown before the video loads, and when "reduce motion" is on (the moment he points at you). |
| `film/wildcat-journey.mp4` | The full film the button plays (with its soundtrack). |
| `montage.html`, `montage.js`, `src/montage.js` | The 3D training montage the loop is recorded from (three.js 0.187, bundled with esbuild): timeline, captions, stamps, split screen, motion blur. |
| `src/m/w1.js` ... `w7.js`, `src/m/study.js` | One file per scene: the set, the action (`act`), the speed ramp (freeze and snap), the lighting and the shots. |
| `src/m/crew.js`, `src/m/buddy.js`, `src/m/common.js`, `src/m/rig.js` | Teammates and coach cheering or arriving; the AI coach drone and its stat panel; signs, flags and the training log; arm locking and ramps. |
| `src/post.js`, `src/fx.js`, `src/detail.js` | The film look (depth of field, bloom, light shafts, grain), particles (rain, splashes, chalk, sweat), surface detail. |
| `sound/` | Code-made montage music. Not used: the banner is silent until Knute picks music. |
| `scene.html`, `scene.js`, `src/main.js`, `src/people.js` | The earlier game day stadium scene, kept as source (people.js also draws the teachers in Week 6). |
| `tools/still.cjs`, `tools/record.cjs` | Draw single moments, or record every frame of the loop (`--page montage`). |

## Paste at the top of the Canvas homepage (HTML editor)

Canvas drops CSS `aspect-ratio` and `height: auto`, so the iframe needs a fixed height: 619 px is 16:9 at Canvas's 1100 px content width.

```html
<p><iframe src="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/game-day/" width="1100" height="619" style="border: 0; width: 100%; max-width: 1100px; height: 619px;" title="MED 7830: AI Literacy for Educators. Game day banner: click to see your journey" allow="autoplay; fullscreen" allowfullscreen="allowfullscreen"></iframe></p>
<p><a href="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/game-day/" target="_blank" rel="noopener">Open the game day banner and your journey film in a new tab</a></p>
```

## Re-making the loop

```
cd game-day && npm install && npm run build
node tools/still.cjs --page montage --q film --size 1280x720 --t 1.0,9.3,12.8,23.2,25.8,29.4 --out /tmp/stills
for k in 1 2 3 4; do node tools/record.cjs --page montage --q film --fps 30 --size 1920x1080 --blur 2 --out /tmp/frames --part $k/4 & done; wait
ffmpeg -framerate 30 -i /tmp/frames/f%05d.jpg -an -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -movflags +faststart training-montage-loop.mp4
```

CRF 24 keeps the 30 s loop near 25 MB (CRF 20 doubles it with no visible gain at banner size). If a recording is cut short,
`--range a-b` draws only frames a to b-1, so the missing frames can be filled in without starting over.

Both tools need Playwright with Chromium and `NODE_PATH=$(npm root -g)`; parts are numbered from 1. They draw with
software graphics (about 12 seconds a frame per part with motion blur, four parts side by side), so the banner never
runs 3D in a student's browser: it only plays a video. `montage.html?t=9.3` opens the montage paused on one moment;
`window.__gd.gap()` measures clearances between props and a Wildcat.

Timeline (seconds): 0 Week 1 · 3.1 Week 2 · 6.4 Week 3 · 8.9 the night before · 11.0 Week 4 · 13.7 Week 5 ·
16.3 Week 6 · 19.9 Week 7 (23.0 to 24.4 split screen, 24.5 READY stamp) · 25.3 he points at you and the button grows
(`CALL` in index.html, to 29.9) · 26.5 pull back over the trail · 28.5 the picture dims and the button moves to the
middle (`FINALE`) · 29.3 the page holds the loop for 3.5 s (`HOLD_AT`, `HOLD`) · 30 loop.
