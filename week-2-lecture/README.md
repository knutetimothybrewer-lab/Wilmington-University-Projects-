# Week 2 micro-lecture · The Game Plan

A 15-slide presenter deck for recording the **Week 2 micro-lecture** of *AI Literacy for Educators* (Wilmington University). It uses the Week 2 Digital Learning Module's look: Wildcat football in Wilmington green and gold (stadium, Coach Wildcat, chalkboard, play diagrams). All artwork is original. The slides carry visuals and a few words. The talking points are in the speaker notes.

**Live link:** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-2-lecture/

## Slides

| # | Slide | Builds (clicks) |
|---|---|---|
| 1 | Kickoff: The Game Plan, Better Prompts, Checked Answers |  |
| 2 | Four quarters, one rule: check the film | 4 |
| 3 | Same topic, two very different plays (play diagrams) | 4 |
| 4 | Every line you add is one less guess (guess chips turn green) | 4 |
| 5 | The huddle: example, constraints, audience | 4 |
| 6 | CRAFT: the five-part play call (jerseys flip) | 6 |
| 7 | Chalk talk: weak line out, strong line in | 5 |
| 8 | T is a loop: check, fix one thing, run it again | 4 |
| 9 | A thick playbook, a buried play: lost in the middle (Liu et al. 2024 chart) | 3 |
| 10 | Give it less, and put the key part first | 3 |
| 11 | Grounding is the game plan: three guardrails together | 4 |
| 12 | Film room: a citation shows where to look, not proof | 5 |
| 13 | Scouting report: five fakes a model can run | 5 |
| 14 | Guardrails cut the flags, film review catches the rest (6-step routine) | 7 |
| 15 | Final whistle: takeaways and the Week 2 assignment | 2 |

## Presenting and recording

- **Full screen:** the **Full screen** button (top right, fades when the mouse is still) or **F**. Esc leaves full screen.
- **Advance:** → , Space, Page Down, a click on the slide, or a presentation clicker. **Back:** ← or Page Up. Shift + arrow skips a slide's builds.
- **S** (or the **Speaker view** button) opens the speaker view in a second window: notes, a timer, the clock, build dots and what's next. Put it on your second screen and record the main window. The two windows stay in sync on the live link.
- **N** shows notes on the same screen, **O** an overview, **B** a black screen, **M** calm motion, **?** all keys.
- Deep links: `#7` opens slide 7, `#7.3` opens slide 7 at build 3.
- The stage is a fixed 1920 × 1080 (16:9) and scales to any window.

## Editing

Edit `slides.html` (slides and speaker notes in `<aside class="notes">`), `theme.css` (the Week 2 look) and `theme.js` (stadium, coach, animated charts), then rebuild the single self-contained `index.html`:

```
python3 tools/lecture-kit/build.py week-2-lecture/src.html week-2-lecture/index.html
```

Shared parts live in `tools/lecture-kit/` (engine, base components, progress rail) and `tools/gameplan-kit/` (Wildcat coach, stadium, play diagrams).

**Sources:** the lost-in-the-middle numbers are from Liu et al. (2024), TACL 12. Prompt outputs, the monarch answers and the guardrail bar chart are labeled illustrative, as in the Week 2 reading.
