# Week 7 micro-lecture · Go for Launch

A 15-slide presenter deck for recording the **Week 7 micro-lecture** of *AI Literacy for Educators* (Wilmington University). It uses the Week 7 module's look: Mission Control at night (navy consoles, cyan and amber readouts, green GO lamps) and the same launch pad scene. The slides carry visuals and a few words. The talking points are in the speaker notes.

A live "PAD 7" camera follows the whole lecture. It fills the title slide, shrinks to a small monitor in the top right corner, and the countdown clock drops a minute with each slide while the sky moves from night to sunrise. On slide 3 the camera grows and each click brings another pad system online. The last click of the last slide plays the launch: liftoff, booster separation and orbit (about 30 seconds).

**Live link (unchanged):** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-7-lecture/

## Slides

| # | Slide | Builds (clicks) |
|---|---|---|
| 1 | Go for Launch: the pad at night; one click turns the floodlights on | 1 |
| 2 | The capstone in one sentence | 4 |
| 3 | Every week built part of this mission (the pad comes online) | 6 |
| 4 | Inspect the AI draft line by line (go or no-go calls) | 5 |
| 5 | The plan runs 25 minutes over (timing bar) | 5 |
| 6 | What goes in the lesson package (the payload) | 4 |
| 7 | The log is the evidence of your judgment (the flight log) | 6 |
| 8 | Every student is on the crew (agency and access) | 3 |
| 9 | Peer feedback, then revise and log it (simulator run) | 8 |
| 10 | Four parts of the advocacy plan | 4 |
| 11 | Use is ahead of guidance (RAND 2025) | 4 |
| 12 | Recommend what's specific and fair (mission rules) | 5 |
| 13 | Plan the next mission (UNESCO framework) | 6 |
| 14 | What the review board scores (capstone rubric) | 6 |
| 15 | You direct. AI drafts: takeaways, the capstone, then the launch | 8 |

## Presenting and recording

- **Full screen:** the **Full screen** button (top right, fades when the mouse is still) or **F**. Esc leaves full screen.
- **Advance:** → , Space, Page Down, a click on the slide, or a presentation clicker. **Back:** ← or Page Up. Shift + arrow skips a slide's builds.
- **S** (or the **Speaker view** button) opens the speaker view in a second window: notes, a timer, the clock, build dots and what's next. Put it on your second screen and record the main window. The two windows stay in sync on the live link.
- **N** shows notes on the same screen, **O** an overview, **B** a black screen, **M** calm motion, **?** all keys.
- **The launch:** on slide 15, click 7 shows "All stations are go" and click 8 plays the launch. Talk over it or let it run; it ends on "You direct. AI drafts." Press ← to come back to the slide. With calm motion on (**M**) it goes straight to the orbit view.
- Deep links: `#7` opens slide 7, `#7.3` opens slide 7 at build 3.
- The stage is a fixed 1920 × 1080 (16:9) and scales to any window.

## Editing

Edit `slides.html` (slides and speaker notes in `<aside class="notes">`), `theme.css` (the Week 7 look and the camera shapes) and `theme.js` (what the pad does on each slide, and the launch timeline), then rebuild the single self-contained `index.html`:

```
python3 tools/lecture-kit/build.py week-7-lecture/src.html week-7-lecture/index.html
```

The launch pad scene comes from the Week 7 module: `week-7-walkthrough/scene.html` and `scene.css` (drawn by `scene.py`). Shared parts live in `tools/lecture-kit/` (engine, base components, progress rail). The title text and mission patch are in `src.html`, on the camera layer.

The mission, vehicle and patch are original designs. No real agency names, logos or insignia are used.

**Sources:** RAND (2025); Ballotpedia (2025) state guidance count; UNESCO (2024) AI competency framework for teachers. The AI lesson draft and log entries are fictional, as labeled. **Keep it current:** state and district policy counts change quickly; recheck each term.
