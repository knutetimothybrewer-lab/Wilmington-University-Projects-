# Week 2 · The Daily Prompt

An animated, interactive student walkthrough for **Week 2 of AI Literacy for Educators** (Wilmington University), built from the master course outline. The theme is a 1950s fact-check newsroom: students draft prompts at the copy desk, check claims against a source, and stamp them VERIFIED, CORRECTION, or NOT IN SOURCE. They earn 14 stamps on a press pass and finish with a front-page certificate they download or screenshot and submit in Canvas.

Nothing is scored and there is no answer reveal. A wrong answer comes back with an editor's clue, then a stronger hint if it's missed again.

- **File:** `week-2-walkthrough/index.html`. One self-contained file with inline CSS and JS, no backend, no tracking.
- **External requests:** only the optional Google Fonts stylesheet. If it's blocked, system fonts take over.
- **Can't skip ahead:** Next (and the section list, keyboard, and links) stays locked on a page with an activity until that stop is finished. Pages before the first unfinished stop stay open for review.
- **Length:** about 60 minutes.
- **Data:** name and progress are saved only in the student's browser (localStorage).

## Live link

```
https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-2-walkthrough/
```

Deep links jump to a slide, for example `…/week-2-walkthrough/#s12` for the fact-check desk.

## Canvas

`canvas-page.html` has three paste-ready blocks: the Week 2 overview page (walkthrough embedded), the front-page completion assignment, and the Week 2 lab (three prompts, one check).

## What's inside

| # | Slide | Stamp activity |
|---|---|---|
| 1 | Title: spinning newspaper, name entry | |
| 2 | Press pass of 14 stamps (also a jump menu) | |
| 3 | Same topic, different prompts: typewriter side by side | Order 4 prompts from vague to clear |
| 4 | Prompt mixer: example, constraints, audience | Try all three additions |
| 5 | CRAFT typewriter keys | Press all five keys |
| 6 | Sort CRAFT clippings | Sort all 8 |
| 7 | Copy desk: build a CRAFT prompt for a fractions review | Pick the strong line for each letter |
| 8 | T is for Test: fix three problems in a draft | Choose the right follow-up for all three |
| 9 | Lost in the middle: move a key fact through 20 documents | Try start, middle, end; answer the question |
| 10 | Long-material habits: helps or hurts | Sort all 7 |
| 11 | Grounding: switch on the three guardrails | Try each, then all three |
| 12 | Fact-check desk: monarch reading and 5 cited claims | Stamp all five correctly |
| 13 | Confabulations: five kinds (flip cards) | Flip all five |
| 14 | Guardrails reduce errors, they don't remove them | Slide to 3 guardrails, answer the question |
| 15 | The editor's verification routine | Put 6 steps in order |
| 16 | Quick review | Answer 6 questions |
| 17 | Front page certificate (PNG download) | |
| 18 | This week's lab | |
| 19 | Sources | |

AI outputs on the slides are written for teaching and show typical behavior. The lost-in-the-middle curve and the guardrail percentages are illustrative.

## Editing

Edit `slides.html`, `data.js`, `app.js`, or `src.html`, then rebuild:

```
python3 tools/deck-kit/build.py week-2-walkthrough/src.html week-2-walkthrough/index.html
```
