# Week 7 micro-lecture · Opening Night

A 15-slide presenter deck for recording the **Week 7 micro-lecture** of *AI Literacy for Educators* (Wilmington University). It uses the Week 7 walkthrough's look: a theater (crimson curtains, gold trim, marquee lights, playbill cream and a dark stage), drawn in CSS. The slides carry visuals and a few words. The talking points are in the speaker notes.

**Live link (after merge):** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-7-lecture/

## Slides

| # | Slide | Builds (clicks) |
|---|---|---|
| 1 | Opening Night: curtains part on the marquee |  |
| 2 | The capstone in one sentence | 4 |
| 3 | Every week has a part in the show (playbill) | 6 |
| 4 | Read the AI draft like a director | 5 |
| 5 | The show runs 25 minutes over (timing bar) | 5 |
| 6 | What goes in the lesson package | 4 |
| 7 | The log is the evidence of your judgment | 6 |
| 8 | Every student has a part (agency and access) | 3 |
| 9 | Peer feedback, then revise and log it | 8 |
| 10 | Four parts of the advocacy plan | 4 |
| 11 | Use is ahead of guidance (RAND 2025) | 4 |
| 12 | Recommend what's specific and fair | 5 |
| 13 | Plan the next season (UNESCO framework) | 6 |
| 14 | The critics judge the show (capstone rubric) | 6 |
| 15 | Curtain call: takeaways and the capstone | 7 |

## Presenting and recording

- **Full screen:** the **Full screen** button (top right, fades when the mouse is still) or **F**. Esc leaves full screen.
- **Advance:** → , Space, Page Down, a click on the slide, or a presentation clicker. **Back:** ← or Page Up. Shift + arrow skips a slide's builds.
- **S** (or the **Speaker view** button) opens the speaker view in a second window: notes, a timer, the clock, build dots and what's next. Put it on your second screen and record the main window. The two windows stay in sync on the live link.
- **N** shows notes on the same screen, **O** an overview, **B** a black screen, **M** calm motion, **?** all keys.
- Deep links: `#7` opens slide 7, `#7.3` opens slide 7 at build 3.
- The stage is a fixed 1920 × 1080 (16:9) and scales to any window.

## Editing

Edit `slides.html` (slides and speaker notes in `<aside class="notes">`), `theme.css` (the Week 7 look) and `theme.js` (animated charts), then rebuild the single self-contained `index.html`:

```
python3 tools/lecture-kit/build.py week-7-lecture/src.html week-7-lecture/index.html
```

Shared parts live in `tools/lecture-kit/` (engine, base components, progress rail).

**Sources:** RAND (2025); Ballotpedia (2025) state guidance count; UNESCO (2024) AI competency framework for teachers. The AI lesson draft and log entries are fictional, as labeled. **Keep it current:** state and district policy counts change quickly; recheck each term.
