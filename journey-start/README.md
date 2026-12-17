# The start page for the course homepage

The Wildcat stands on the school steps at golden hour, waves, and says **"Hey! Click me to start our journey."**
One click plays *The Wildcat's Journey* (the 2 minute 18 second course film) with sound, full screen where the
browser allows it. When the film ends, or on Escape or Close, the page comes back and the bubble offers to watch it again.

Knute asked for it on Dec 16 2026: a brand new first page for the homepage "that has him there that says he click me to
start our journey", which starts the film by itself in place of the training montage, and that should "match the theme
very homie very collegesk but inviting".

Live page after merge: https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/journey-start/

## What is in this folder

| File | What it is |
| --- | --- |
| `index.html` | The whole page: the looping picture, the speech bubble button, the course pennant, the film player. No build step. |
| `welcome-loop.mp4` | A silent 10 second loop of the Wildcat on the steps (he waves and says the line, gives a thumbs up, waves you in). |
| `poster.jpg` | The loop's first picture, shown while the video loads and when motion is turned off. |
| `film/wildcat-journey.mp4` | The film, 1280 x 720 with sound: the same file as the film folder's small copy. |
| `fonts/` | The Graduate typeface by Eduardo Tunni (SIL Open Font License, text in `fonts/Graduate-OFL.txt`) for the bubble and pennant, kept here so the page needs nothing from outside. |

## Where the picture comes from

The scene is part of the film's own code, so the Wildcat, the school and the light match the film:
`wildcat-journey/src/sets/start.js`, opened with `wildcat-journey/index.html?only=start`. It is the shared 3D Wildcat
(`wildcat-3d/`, athlete build) with his backpack. The loop is exactly 10 seconds long and every motion in it repeats
on that beat (`pose({ loop: 10 })`), so the video joins itself without a jump.

To change the loop, edit `start.js`, rebuild the film page (`cd wildcat-journey && npm run build`), and step the scene
in headless Chromium as the film is recorded (see `wildcat-journey/README.md`): open
`wildcat-journey/index.html?t=0&only=start&fur=hero`, hide the page's overlays, and draw film seconds 10 to 20 (the
scene's second turn, when every spring has settled) at 60 pictures a second with `window.__wj.seek(seconds)`. Blend the
600 pictures in pairs into 300 frames at 30 a second and join them into `welcome-loop.mp4`, full HD, with no sound
track. The picture at second 20 comes out identical to the one at second 10, byte for byte, which is the check that the
loop closes.

Two details matter when joining:

- Give the whole loop one keyframe (ffmpeg with x264: `-g 300 -keyint_min 300 -sc_threshold 0`). With a keyframe every
  second the picture's fine texture refreshed once a second, a faint shimmer in a scene this still. One keyframe also
  makes the file smaller (7.5 MB at `-crf 20`).
- Save the first recorded picture as `poster.jpg`, not the video's first frame. He blinks right as the loop starts, so
  the first video frame already blends in a half-closed eye.

## How the page works

- Every size on the page is a share of the frame's width, so the bubble, pennant and hint keep their place at any size.
- The bubble swells a little while the Wildcat is "saying" the line (`SAY` in the script holds those loop seconds).
- The film is only fetched after the click (`preload="none"`), so the page itself stays light.
- With "reduce motion" turned on, the loop and the bubble's bobbing stop and the poster shows instead.
- Keyboard: Tab reaches the bubble, Enter or Space plays, Escape closes the film. While the film is full screen the
  browser keeps the first Escape for leaving full screen, and the film carries on in the frame; Escape again, or the
  Close button, closes it. Focus then returns to the bubble.
- Inside another page (the Canvas homepage) the picture sits at the top of its frame and the space it does not fill is
  left clear, so a column narrower than the frame shows no black bars. Opened on its own, the surround is black.
- If the frame is not allowed to go full screen, the film plays inside the frame.
- Over the playing film, the "Film not playing?" line steps aside once the film has plainly been playing for a few
  seconds, and the Close button rests like the player's own controls. Any pointer move, tap or key brings the button
  back; it stays while the film is paused and while it has keyboard focus. Escape closes the film at any time.

## Putting it on the Canvas homepage

Canvas removes scripts and styles from a page, so the start page is embedded as a fixed-size frame with a backup link.
The paste-ready code is in the project files: `canvas-buttons/Course homepage start page code.txt`.
