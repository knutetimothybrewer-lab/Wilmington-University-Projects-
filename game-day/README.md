# Training Montage: the course homepage banner

The banner at the top of the Canvas homepage for **MED 7830: AI Literacy for Educators**. It is a wide 16:9 "movie"
that loops silently: a gritty, warm, film-grain training montage in which the WU Wildcat (the shared 3D model in
`wildcat-3d/`, given a more athletic build for this banner only) trains through the seven weeks of the course, one
discipline per week, then plants the WU flag on a summit and points at the viewer: **Click here to see your journey**.
A click anywhere plays the full Wildcat's Journey film with sound, full screen where the browser allows it
(Esc or "Close film" returns to the banner). It replaced the game day stadium loop in December 2026.

| Week | Training | Caption |
| --- | --- | --- |
| 1 | Sprints on the track at dawn | How LLMs work: build the base |
| 2 | Jiu-jitsu takedown drill | Strong prompts: technique beats force |
| 3 | Heavy back squats (the bar bends) | Building materials: rep by rep |
| 4 | Freestyle laps | Every learner: adapt to the water |
| 5 | Boxing pad work with a Wildcat coach | Feedback and grading: listen to the coach |
| 6 | Rope climb in the pines | AI-smart assignments: the tools help, you climb |
| 7 | The summit, the WU flag, then he points at you | Capstone: the summit |

| File | What it is |
| --- | --- |
| `index.html` | The banner page: the loop video, the course title, the call-to-action button and the film player. |
| `training-montage-loop.mp4` | The 21.3-second loop (1920 x 1080, 60 frames a second) with its music track. It autoplays muted; the **Play music** button unmutes it. |
| `sound/montage.py`, `sound/synth.py`, `sound/master_lib.py` | The original montage music, made from scratch with numpy (nothing sampled). Each week's cut lands on a downbeat and the tempo climbs as he trains; a full brass chord hits when he points at you. |
| `poster.jpg` | The still shown before the video loads, and when "reduce motion" is on. |
| `film/wildcat-journey.mp4` | The full film the button plays (with its soundtrack). |
| `montage.html`, `montage.js`, `src/montage.js` | The 3D training montage the loop is recorded from (three.js 0.187, bundled with esbuild). |
| `scene.html`, `scene.js`, `src/main.js`, `src/people.js` | The earlier game day stadium scene, kept as source. |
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
node tools/still.cjs --page montage --t 1.5,3.6,6.6,8.6,11.4,13.6,16.5,19.8 --size 1920x1080 --q film --out /tmp/stills
for k in 1 2 3 4; do node tools/record.cjs --page montage --q film --fps 60 --size 1920x1080 --out /tmp/frames --part $k/4 & done; wait
ffmpeg -framerate 60 -i /tmp/frames/f%05d.jpg -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -movflags +faststart /tmp/silent.mp4
python3 sound/montage.py /tmp/raw.wav     # then bring it to about -16 LUFS with master_lib.limit (loop-aware), see the script header
ffmpeg -i /tmp/silent.mp4 -i /tmp/master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -t 21.3 -movflags +faststart training-montage-loop.mp4
```

Both tools need Playwright with Chromium and `NODE_PATH=$(npm root -g)`; parts are numbered from 1. They draw with
software graphics (2 to 4 seconds a frame with four parts side by side), so the banner never runs 3D in a student's
browser: it only plays a video. `montage.html?t=6.6` opens the montage paused on one moment.

Timeline (seconds): 0 Week 1 · 2.9 Week 2 · 5.5 Week 3 · 8.0 Week 4 · 10.3 Week 5 · 12.5 Week 6 · 14.7 Week 7 ·
18.35 he points at you and the button grows ("Click here to see your journey", `CALL` in index.html) · 21.3 loop.
