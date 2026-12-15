# Week 2 micro-lecture · The Daily Prompt

A 15-slide presenter deck for recording the **Week 2 micro-lecture** of *AI Literacy for Educators* (Wilmington University). It uses the Week 2 walkthrough's look: a 1950s newsroom (newsprint cream, ink black, red editor's pencil). The slides carry visuals and a few words. The talking points are in the speaker notes.

**Live link (after merge):** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-2-lecture/

## Slides

| # | Slide | Builds (clicks) |
|---|---|---|
| 1 | Front page: Better Prompts, Checked Answers |  |
| 2 | In this edition: four sections, one rule | 4 |
| 3 | Same topic, two very different drafts | 4 |
| 4 | Every line you add is one less guess (guess chips turn green) | 4 |
| 5 | Example, constraints, audience: the prompt mixer | 4 |
| 6 | CRAFT: five parts of a complete prompt | 6 |
| 7 | Copy desk: weak line out, strong line in | 5 |
| 8 | T is a loop: check, fix one thing, run again | 4 |
| 9 | Lost in the middle (Liu et al. 2024 chart) | 3 |
| 10 | Give it less, and put the key part first | 3 |
| 11 | Grounding: three guardrails together | 4 |
| 12 | A citation shows where to look, not proof (verdict stamps) | 5 |
| 13 | Corrections: five kinds of confident error | 5 |
| 14 | Guardrails shrink errors, you catch the rest (6-step routine) | 7 |
| 15 | Going to press: takeaways and the Week 2 assignment | 2 |

## Presenting and recording

- **Full screen:** the **Full screen** button (top right, fades when the mouse is still) or **F**. Esc leaves full screen.
- **Advance:** → , Space, Page Down, a click on the slide, or a presentation clicker. **Back:** ← or Page Up. Shift + arrow skips a slide's builds.
- **S** (or the **Speaker view** button) opens the speaker view in a second window: notes, a timer, the clock, build dots and what's next. Put it on your second screen and record the main window. The two windows stay in sync on the live link.
- **N** shows notes on the same screen, **O** an overview, **B** a black screen, **M** calm motion, **?** all keys.
- Deep links: `#7` opens slide 7, `#7.3` opens slide 7 at build 3.
- The stage is a fixed 1920 × 1080 (16:9) and scales to any window.

## Editing

Edit `slides.html` (slides and speaker notes in `<aside class="notes">`), `theme.css` (the Week 2 look) and `theme.js` (animated charts), then rebuild the single self-contained `index.html`:

```
python3 tools/lecture-kit/build.py week-2-lecture/src.html week-2-lecture/index.html
```

Shared parts live in `tools/lecture-kit/` (engine, base components, progress rail).

**Sources:** the lost-in-the-middle numbers are from Liu et al. (2024), TACL 12. Prompt outputs, the monarch answers and the guardrail bar chart are labeled illustrative, as in the Week 2 reading.
