# Wildcat course buttons for Canvas

One animated, interactive button page (`index.html`) that links to any week's Digital Learning Module (walkthrough), lecture, or the Week 1 LLM basics primer. The 3D Wildcat (the shared model in `wildcat-3d/`, pictures in `img/dlm-cat-*.webp`) peeks over the button with his paws hooked over its edge. He breathes and blinks, turns his head and eyes to follow the pointer anywhere on the page, and when the pointer is on the button or on him he roars, slides his claws out and rakes them down the button, leaving claw marks behind the tips, on keyboard focus, or on tap. Clicking opens the target in a new tab. Motion turns off for people who set "reduce motion".

Choose the target with query parameters:

- `?week=1&kind=walkthrough` (default; the button says "Digital Learning Module")
- `?week=3&kind=lecture`
- `?kind=fundamentals` (Week 1 LLM basics)
- optional `&sub=Your subtitle` to override the small line of text

## Paste into a Canvas page (HTML editor)

```html
<p><iframe src="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/canvas-buttons/?week=1&amp;kind=walkthrough" width="640" height="290" style="border: 0; max-width: 100%;" title="Start the Week 1 Digital Learning Module" loading="lazy"></iframe></p>
<p><a href="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-1-walkthrough/" target="_blank" rel="noopener">Open the Week 1 Digital Learning Module in a new tab</a></p>
```

Canvas strips scripts and animations from page HTML, so the animation lives in this GitHub Pages page and Canvas shows it in an iframe. The plain text link underneath is a backup for screen readers or if the iframe is blocked.



## Micro-lecture button (`lecture.html`)

A second, different-looking button for the weekly micro-lectures, so students don't confuse it with the Digital Learning Module button. The Wildcat, in a green sweatsuit, jogs in and holds up a waving gold flag that reads "Click HERE to go through the lecture on your own". It blinks, follows the mouse with its eyes, and cheers and waves the flag hard on hover, focus or tap. Use `?week=N` to pick the week, which links to `week-N-lecture/`.

```html
<p><iframe src="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/canvas-buttons/lecture.html?week=1" width="640" height="300" style="border: 0; max-width: 100%;" title="Week 1 Micro-Lecture: click here to go through the lecture on your own" loading="lazy"></iframe></p>
<p><a href="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-1-lecture/" target="_blank" rel="noopener">Go through the Week 1 Micro-Lecture on your own</a></p>
```

## LLM Fundamentals badge (`fundamentals.html`)

A third look, for the Week 1 LLM basics primer (`week-1-fundamentals/`): a round green-and-gold badge with a baby Wildcat cub reading a storybook under the Story Tree, and a cream ribbon banner reading "Week 1 · Start here / LLM Fundamentals / The Story Tree Classroom". The cub blinks, tilts its head, wags its tail and turns a page. On hover, focus or tap it bounces, mews and leaves fall. The cub starts fully off screen and hops in, then a huge red "Click here to start" arrow on its left nudges toward it. Embed it at 1000 x 395 (any size with a 760:300 ratio works; it scales to the iframe width), the same way as the other buttons.


## The Wildcat's growl (`growl.js`, `sound/growl.mp3`)

Clicking or tapping the Wildcat on any banner or button plays a real lion's roar (1.75 seconds, about -17 LUFS so it isn't loud). It is trimmed from ["Lion raring-sound1TamilNadu178.ogg"](https://commons.wikimedia.org/wiki/File:Lion_raring-sound1TamilNadu178.ogg) by த*உழவன் on Wikimedia Commons, released into the public domain by its author (the second roar, 4.8 to 6.55 s, low rumble filtered, faded in and out). Browsers only allow sound after a click, so it never plays on its own. On the module and micro-lecture buttons a click on the Wildcat growls instead of opening the link; a click on the button or flag still opens it. The assignment banners, reading banners and the Week 7 growth banner load `growl.js` too.
