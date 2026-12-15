# Week 5 micro-lecture · The Swole Academy

A 15-slide presenter deck for recording the **Week 5 micro-lecture** of *AI Literacy for Educators* (Wilmington University). It uses the Week 5 walkthrough's look: the sunlit warehouse gym (bumper plates, chalk, chunky ink outlines, red and gold). The slides carry visuals and a few words. The talking points are in the speaker notes.

**Live link (after merge):** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-5-lecture/

## Slides

| # | Slide | Builds (clicks) |
|---|---|---|
| 1 | Title over the Swole Academy backdrop |  |
| 2 | AI is your spotter, not the head coach (Gallup 2025 quality by task) | 3 |
| 3 | Check each score against the words (one rubric row per click) | 3 |
| 4 | Specific, rubric-linked, a next step (send, rewrite, skip) | 5 |
| 5 | A study buddy spots, it never lifts (settings and a test chat) | 4 |
| 6 | Detectors miss, and they accuse (the Juice-O-Meter's four cases) | 5 |
| 7 | Who gets flagged? English learners (Liang et al. 2023) | 4 |
| 8 | Five steps before any accusation | 6 |
| 9 | Curls won't help your deadlift (items match the objective's verb) | 2 |
| 10 | Four checks on every AI item (no foam plates) | 5 |
| 11 | Read the data, not the hype (Sam's synthetic progress chart) | 3 |
| 12 | Six AI claims about Sam's chart | 6 |
| 13 | A goal you can count has four parts | 6 |
| 14 | Machines weigh the bar, people call it | 2 |
| 15 | Cool-down: takeaways and the Week 5 assignment | 6 |

## Presenting and recording

- **Full screen:** the **Full screen** button (top right, fades when the mouse is still) or **F**. Esc leaves full screen.
- **Advance:** → , Space, Page Down, a click on the slide, or a presentation clicker. **Back:** ← or Page Up. Shift + arrow skips a slide's builds.
- **S** (or the **Speaker view** button) opens the speaker view in a second window: notes, a timer, the clock, build dots and what's next. Put it on your second screen and record the main window. The two windows stay in sync on the live link.
- **N** shows notes on the same screen, **O** an overview, **B** a black screen, **M** calm motion, **?** all keys.
- Deep links: `#7` opens slide 7, `#7.3` opens slide 7 at build 3.
- The stage is a fixed 1920 × 1080 (16:9) and scales to any window.

## Editing

Edit `slides.html` (slides and speaker notes in `<aside class="notes">`), `theme.css` (the Week 5 look) and `theme.js` (animated charts), then rebuild the single self-contained `index.html`:

```
python3 tools/lecture-kit/build.py week-5-lecture/src.html week-5-lecture/index.html
```

Shared parts live in `tools/lecture-kit/` (engine, base components, progress rail).

**Sources:** Gallup & Walton Family Foundation (2025); Liang et al. (2023), Patterns; OpenAI (2023) classifier withdrawal; Turnitin instructor guidance; RAND (2025). Student work, detector cases and Sam's data are fictional or synthetic, as labeled. **Keep it current:** recheck detector guidance each term.
