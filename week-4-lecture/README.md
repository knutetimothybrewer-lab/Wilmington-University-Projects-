# Week 4 micro-lecture · The Custom Garage

A 15-slide presenter deck for recording the **Week 4 micro-lecture** of *AI Literacy for Educators* (Wilmington University). It uses the Week 4 walkthrough's look: the neon night garage (rainy neon city, purple underglow, teal holo screens, caution yellow). The slides carry visuals and a few words. The talking points are in the speaker notes.

**Live link (after merge):** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-4-lecture/

## Slides

| # | Slide | Builds (clicks) |
|---|---|---|
| 1 | Title over the Custom Garage backdrop |  |
| 2 | Every class has custom builds (seats light up; IDEA categories) | 2 |
| 3 | Only a modification moves the finish line (three-lane race) | 3 |
| 4 | AI is a tool in the shop, not the crew chief (plus the privacy rule) | 3 |
| 5 | Deliver the accommodation as written (Jordan's 504 plan) | 3 |
| 6 | Ask for the change, then what it dropped (the quiet modification) | 2 |
| 7 | Five fixes on one AI-drafted slide (rock cycle tune-up) | 5 |
| 8 | UDL: build options in from the start | 4 |
| 9 | Inspect the tool before students ride (six audit checks, ADA Title II dates) | 7 |
| 10 | Works for some students, fails others (speech recognition error rates) | 2 |
| 11 | When a tool fails a student, fix the road | 3 |
| 12 | Four AI helpers, four things to check (assistive tech, Leo's captions) | 5 |
| 13 | Bias in, bigger bias out (training-data fuel mix) | 2 |
| 14 | AI drafts supports, it never judges a child (SEB) | 3 |
| 15 | Leaving the garage: takeaways, the lab and Same Prompt, Different Answers | 6 |

## Presenting and recording

- **Full screen:** the **Full screen** button (top right, fades when the mouse is still) or **F**. Esc leaves full screen.
- **Advance:** → , Space, Page Down, a click on the slide, or a presentation clicker. **Back:** ← or Page Up. Shift + arrow skips a slide's builds.
- **S** (or the **Speaker view** button) opens the speaker view in a second window: notes, a timer, the clock, build dots and what's next. Put it on your second screen and record the main window. The two windows stay in sync on the live link.
- **N** shows notes on the same screen, **O** an overview, **B** a black screen, **M** calm motion, **?** all keys.
- Deep links: `#7` opens slide 7, `#7.3` opens slide 7 at build 3.
- The stage is a fixed 1920 × 1080 (16:9) and scales to any window.

## Editing

Edit `slides.html` (slides and speaker notes in `<aside class="notes">`), `theme.css` (the Week 4 look) and `theme.js` (animated charts), then rebuild the single self-contained `index.html`:

```
python3 tools/lecture-kit/build.py week-4-lecture/src.html week-4-lecture/index.html
```

Shared parts live in `tools/lecture-kit/` (engine, base components, progress rail).

**Sources:** NCES (2024); Koenecke et al. (2020), PNAS; CAST UDL Guidelines 3.0 (2024); 34 CFR 300.39 and 300.321; U.S. DOJ ADA Title II web rule (2024) with the April 2026 one-year extension (rechecked December 2026); EU AI Act, Art. 5. Students, plans, apps and the fuel-mix numbers are fictional or illustrative, as labeled. **Keep it current:** recheck the ADA Title II compliance dates each term.
