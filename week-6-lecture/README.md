# Week 6 micro-lecture · The Skyline Job

A 14-slide presenter deck for recording the **Week 6 micro-lecture** of *AI Literacy for Educators* (Wilmington University). It uses the Week 6 walkthrough's look: the job site (hazard stripes, hi-vis yellow, safety orange, steel, a blueprint-blue slide). The slides carry visuals and a few words. The talking points are in the speaker notes.

**Live link (after merge):** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-6-lecture/

## Slides

| # | Slide | Builds (clicks) |
|---|---|---|
| 1 | Title over the Skyline Job backdrop |  |
| 2 | Students are already using AI (Pew 2025, 2026) | 2 |
| 3 | Teens draw lines, nobody shows them where (acceptable vs. not) | 3 |
| 4 | Few are taught, fewer have rules (RAND 2025) | 2 |
| 5 | Power tool or crutch? (three ways to frame a wall) | 4 |
| 6 | Who does the thinking? (same goal, two uses) | 3 |
| 7 | Teach students to red-tag claims (myth, outdated, fabricated) | 3 |
| 8 | A disclosure is a building permit (plus an APA-style reference) | 4 |
| 9 | AI-resistant or AI-supported? (two blueprints) | 9 |
| 10 | Upgrade an essay AI writes in seconds | 7 |
| 11 | Post rules a student can follow (plus a template) | 5 |
| 12 | Can you upload it? (traffic lights) | 6 |
| 13 | Copyright needs a human author | 3 |
| 14 | Topping out: takeaways and the Week 6 assignment | 6 |

## Presenting and recording

- **Full screen:** the **Full screen** button (top right, fades when the mouse is still) or **F**. Esc leaves full screen.
- **Advance:** → , Space, Page Down, a click on the slide, or a presentation clicker. **Back:** ← or Page Up. Shift + arrow skips a slide's builds.
- **S** (or the **Speaker view** button) opens the speaker view in a second window: notes, a timer, the clock, build dots and what's next. Put it on your second screen and record the main window. The two windows stay in sync on the live link.
- **N** shows notes on the same screen, **O** an overview, **B** a black screen, **M** calm motion, **?** all keys.
- Deep links: `#7` opens slide 7, `#7.3` opens slide 7 at build 3.
- The stage is a fixed 1920 × 1080 (16:9) and scales to any window.

## Editing

Edit `slides.html` (slides and speaker notes in `<aside class="notes">`), `theme.css` (the Week 6 look) and `theme.js` (animated charts), then rebuild the single self-contained `index.html`:

```
python3 tools/lecture-kit/build.py week-6-lecture/src.html week-6-lecture/index.html
```

Shared parts live in `tools/lecture-kit/` (engine, base components, progress rail).

**Sources:** Pew Research Center (2025, 2026); RAND (2025); U.S. Copyright Office, Copyright and Artificial Intelligence, Part 2 (2025); Thaler v. Perlmutter (D.C. Cir. 2025); APA Style guidance on citing generative AI. Students, assignments and AI answers are fictional; the "~10 sec" is labeled illustrative. **Keep it current:** recheck copyright guidance and AI citation formats each term.
