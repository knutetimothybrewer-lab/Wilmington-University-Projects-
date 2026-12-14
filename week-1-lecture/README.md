# Week 1 micro-lecture · From Rules to Language

A 15-slide presenter deck for recording the **Week 1 micro-lecture** of *AI Literacy for Educators* (Wilmington University). It uses the Week 1 walkthrough's "Night Train" look (cream paper, ink navy, signal red, lamp gold, night sky). The slides carry visuals and a few words. The talking points are in the speaker notes.

**Live link (after merge):** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-1-lecture/

## Slides

| # | Slide | Builds (clicks) |
|---|---|---|
| 1 | Title: night train over a viaduct | |
| 2 | The route: four stations | 4 |
| 3 | Seventy years of teaching machines (timeline by era) | 5 |
| 4 | Departures board: four eras of AI | 4 |
| 5 | Learning = finding the right numbers (line fits itself to data) | 5 |
| 6 | Parameters grew ~9,000× in ten years (ordinary scale morphs to log scale) | 2 |
| 7 | 2017: *Attention Is All You Need*, plus the "it was heavy / wobbly" attention demo | 5 |
| 8 | How an LLM writes: tokens, vectors, next-word odds, temperature 1.0 / 0.3 / 2.0 | 5 |
| 9 | Training vs. inference, and the context window | 6 |
| 10 | Three limits: bias, knowledge cutoff, confabulation | 4 |
| 11 | Press Send: a prompt's round trip to the data center | 6 |
| 12 | Energy and water: one prompt, one class, the world (IEA) | 4 |
| 13 | Company, model, app, and free vs. paid vs. school access | 5 |
| 14 | Student data: the FERPA rule of thumb | 4 |
| 15 | Last stop: takeaways and the Week 1 video assignment | 2 |

## Presenting and recording

- **Full screen:** the **Full screen** button (top right, fades when the mouse is still) or **F**. Esc leaves full screen.
- **Advance:** → , Space, Page Down, a click on the slide, or a presentation clicker. **Back:** ← or Page Up. Shift + arrow skips a slide's builds.
- **S** opens the **speaker view** in a second window: notes, a timer, the clock, build dots and what's next. Put it on your second screen and record the main window. The two windows stay in sync, and the speaker view's buttons and keys drive both. (The sync works on the live link; some browsers block it for files opened from disk.)
- **N** shows notes on the same screen, **O** an overview, **F** full screen, **B** a black screen, **M** calm motion, **?** all keys.
- Deep links: `#7` opens slide 7, `#7.3` opens slide 7 at build 3.
- The stage is a fixed 1920 × 1080 (16:9) and scales to any window, so a full-screen recording looks the same on every screen.

## Editing

Edit the sources, then rebuild the single self-contained `index.html`:

- `slides-a.html`, `slides-b.html`, `slides-c.html`: slides and speaker notes (`<aside class="notes">`)
- `theme.css`: Week 1 look
- `theme.js`: animated charts and diagrams, progress rail
- `src.html`: page shell

```
python3 tools/lecture-kit/build.py week-1-lecture/src.html week-1-lecture/index.html
```

The presenter engine (scaling, builds, transitions, speaker view, keys) is shared in `tools/lecture-kit/` for Weeks 2 to 7.

**Keep it current:** prices and plans (slide 13) and the energy figures (slide 12) were checked in December 2026. Token, vector, attention, probability, bias and quiz-score numbers are labeled illustrative, as in the Week 1 reading.
