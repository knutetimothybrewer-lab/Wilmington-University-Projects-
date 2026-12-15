# Wildcat course buttons for Canvas

One animated, interactive button page (`index.html`) that links to any week's Digital Learning Module (walkthrough), lecture, or the Week 1 LLM basics primer. The Wildcat rises up behind the button, grips the front edge with its paws, blinks, follows the mouse with its eyes, and roars (claws out, claw marks) on hover, keyboard focus, or tap. Clicking opens the target in a new tab. Motion turns off for people who set "reduce motion".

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

The Wildcat is an original drawing in school colors, styled after the university mascot.
