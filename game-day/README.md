# Game Day: the course homepage banner

The banner at the top of the Canvas homepage for **MED 7830: AI Literacy for Educators**. It is a wide 16:9 "movie"
that loops silently: the stadium lights bang on across a giant two-deck bowl, the WU Wildcat (the shared 3D model in
`wildcat-3d/`, in a #1 game jersey) charges out of the tunnel with teammates #7, #30 and #78 through a spirit line of
fans and teachers, fans hold up Week 1 to 7 signs, the jumbotron runs a clip from each week, and he roars, then points
at the viewer: **Click here to see your journey**. A click anywhere plays the full Wildcat's Journey film with sound,
full screen where the browser allows it (Esc or "Close film" returns to the banner).

| File | What it is |
| --- | --- |
| `index.html` | The banner page: the loop video, the course title, the call-to-action button and the film player. |
| `game-day-loop.mp4` | The 12-second loop (1920 x 1080, 60 frames a second, no sound). |
| `poster.jpg` | The still shown before the video loads, and when "reduce motion" is on. |
| `film/wildcat-journey.mp4` | The full film the button plays (with its soundtrack). |
| `scene.html`, `scene.js`, `src/` | The 3D scene the loop is recorded from (three.js 0.187, bundled with esbuild). |
| `img/week1-7.jpg` | Stills from the film shown on the jumbotron. |
| `tools/still.cjs`, `tools/record.cjs` | Draw single moments, or record every frame of the loop. |

## Paste at the top of the Canvas homepage (HTML editor)

Canvas drops CSS `aspect-ratio` and `height: auto`, so the iframe needs a fixed height: 619 px is 16:9 at Canvas's 1100 px content width.

```html
<p><iframe src="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/game-day/" width="1100" height="619" style="border: 0; width: 100%; max-width: 1100px; height: 619px;" title="MED 7830: AI Literacy for Educators. Game day banner: click to see your journey" allow="autoplay; fullscreen" allowfullscreen="allowfullscreen"></iframe></p>
<p><a href="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/game-day/" target="_blank" rel="noopener">Open the game day banner and your journey film in a new tab</a></p>
```

## Re-making the loop

```
cd game-day && npm install && npm run build
node tools/still.cjs --t 1.5,3.6,7.6,10.6 --size 1920x1080 --out /tmp/stills         # look at a few moments first
for k in 1 2 3 4; do node tools/record.cjs --fps 60 --size 1920x1080 --out /tmp/frames --part $k/4 & done; wait
ffmpeg -framerate 60 -i /tmp/frames/f%05d.jpg -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -movflags +faststart game-day-loop.mp4
```

Both tools need Playwright with Chromium and `NODE_PATH=$(npm root -g)`. They draw with software graphics
(about 2 seconds a frame with four parts side by side), so the banner itself never runs 3D in a student's browser:
it only plays a video. `scene.html?t=7.6` opens the scene paused on one moment.

Timeline (seconds): 0 lights out in the tunnel · 1.4 high wide view as the light banks bang on · 2.4 the charge out of
the tunnel · 6.6 he plants and roars, confetti · 8.75 he points at you, the jumbotron and button say "Click here" ·
11.45 the lights go down for the loop.
