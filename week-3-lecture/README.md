# Week 3 micro-lecture · The Build Yard

A 15-slide presenter deck for recording the **Week 3 micro-lecture** of *AI Literacy for Educators* (Wilmington University). It uses the Week 3 walkthrough's look: bright primary bricks with studs on a light baseplate, and the yellow brick-wall title from the walkthrough. The slides carry visuals and a few words. The talking points are in the speaker notes.

**Live link (after merge):** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-3-lecture/

## Slides

| # | Slide | Builds (clicks) |
|---|---|---|
| 1 | Title over the Build Yard backdrop |  |
| 2 | Most teachers already build with AI (Gallup 2025 ring and bars) | 1 |
| 3 | Six materials, six different checks (bricks drop in) | 6 |
| 4 | The brief decides the build: CRAFT brief and one-line swaps | 4 |
| 5 | Three crews, one brief, three builds | 4 |
| 6 | Compare with evidence, not impressions | 5 |
| 7 | The key looks finished: work every answer (2 errors light up) | 3 |
| 8 | Slide text isn't a slide file: four problems on an exported slide | 4 |
| 9 | Works on your laptop, now try theirs (four devices and the fix prompt) | 5 |
| 10 | Real data: cite it. Invented data: label it. | 2 |
| 11 | Milestones in order, rubric rows you can score | 8 |
| 12 | Does it replace thinking, or support it? | 4 |
| 13 | Six bricks between a draft and a handout (tower) | 8 |
| 14 | Did AI actually help? Gallup 2026 and a time log | 1 |
| 15 | Leaving the yard: takeaways and the Week 3 assignment | 6 |

## Presenting and recording

- **Full screen:** the **Full screen** button (top right, fades when the mouse is still) or **F**. Esc leaves full screen.
- **Advance:** → , Space, Page Down, a click on the slide, or a presentation clicker. **Back:** ← or Page Up. Shift + arrow skips a slide's builds.
- **S** (or the **Speaker view** button) opens the speaker view in a second window: notes, a timer, the clock, build dots and what's next. Put it on your second screen and record the main window. The two windows stay in sync on the live link.
- **N** shows notes on the same screen, **O** an overview, **B** a black screen, **M** calm motion, **?** all keys.
- Deep links: `#7` opens slide 7, `#7.3` opens slide 7 at build 3.
- The stage is a fixed 1920 × 1080 (16:9) and scales to any window.

## Editing

Edit `slides.html` (slides and speaker notes in `<aside class="notes">`), `theme.css` (the Week 3 look) and `theme.js` (animated charts), then rebuild the single self-contained `index.html`:

```
python3 tools/lecture-kit/build.py week-3-lecture/src.html week-3-lecture/index.html
```

Shared parts live in `tools/lecture-kit/` (engine, base components, progress rail).

**Sources:** Gallup & Walton Family Foundation (2025) and Gallup (2026) survey figures, as cited in the Week 3 reading. The crews, the answer key, the exported slide, the device test, the comparison marks, the practice data table and the time log are labeled illustrative, as in the reading. The title backdrop is the Week 3 walkthrough's own scene (backdrop.jpg), embedded at build time.
