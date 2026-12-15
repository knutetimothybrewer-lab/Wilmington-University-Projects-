# Week 2 · The Game Plan

The animated, interactive **Week 2 Digital Learning Module** for *AI Literacy for Educators* (Wilmington University), built from the master course outline. The theme is Wildcat football: the student is the head coach, the AI is the team, a prompt is a play call, grounding is the game plan, and checking the answer is film review. Students run 14 plays down a drive chart, mark claims VERIFIED, CORRECTION, or NOT IN SOURCE in the film room, and finish with a game ball certificate they download or screenshot and submit in Canvas.

Nothing is scored and there is no answer reveal. A wrong answer comes back with a coach's clue, then a stronger hint if it's missed again. Students can't skip ahead: Next stays locked until the current play is finished. A pop-up at the start and at the end reminds them to download the certificate and submit it in Canvas. The certificate shows "14 of 14 plays completed".

All artwork is original (Wildcat coach, stadium, play diagrams). No real team or league marks are used.

- **File:** `week-2-walkthrough/index.html`. One self-contained file with inline CSS and JS, no backend, no tracking.
- **External requests:** only the optional Google Fonts stylesheet. If it's blocked, system fonts take over.
- **Length:** about 60 minutes.
- **Data:** name and progress are saved only in the student's browser (localStorage).

## Live link

```
https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-2-walkthrough/
```

Deep links jump to a slide, for example `…/week-2-walkthrough/#s12` for the film room (only as far as the student has earned).

## Canvas

`canvas-page.html` has three paste-ready blocks: the Week 2 overview page (module embedded), the certificate completion assignment, and the Week 2 lab (three prompts, one check).

## What's inside

| # | Slide | Play (what the student does) |
|---|---|---|
| 1 | Kickoff: Wildcat Stadium, Coach Wildcat, name entry | |
| 2 | Drive chart: 14 plays down the field (also a jump menu) | |
| 3 | Same topic, different play calls: two animated play diagrams | Order 4 prompts from vague to clear |
| 4 | The huddle: example, constraints, audience | Try all three additions |
| 5 | CRAFT jerseys | Tap all five jerseys |
| 6 | Sort the CRAFT lines | Sort all 8 |
| 7 | Chalk talk: build a CRAFT prompt for a fractions review | Pick the strong line for each letter (weak lines draw a flag) |
| 8 | Halftime adjustments: fix three problems in a draft | Choose the right follow-up for all three |
| 9 | Lost in the middle: move a key fact through 20 documents | Try start, middle, end; answer the question |
| 10 | Long-material habits: moves the chains or draws a flag | Sort all 7 |
| 11 | Grounding: switch on the three guardrails (in bounds, out of bounds) | Try each, then all three |
| 12 | Film room: monarch reading and 5 cited claims | Make the right call on all five |
| 13 | Scouting report: five fakes (flip cards) | Flip all five |
| 14 | Guardrails reduce errors, they don't remove them | Slide to 3 guardrails, answer the question |
| 15 | The film review routine | Put 6 steps in order |
| 16 | Quick review | Answer 6 questions |
| 17 | Game ball certificate (PNG download) | |
| 18 | This week's assignment | |
| 19 | Sources | |

AI outputs on the slides are written for teaching and show typical behavior. The lost-in-the-middle curve and the guardrail percentages are illustrative.

## Editing

Edit `slides.html`, `data.js`, `app.js`, or `src.html`, then rebuild:

```
python3 tools/deck-kit/build.py week-2-walkthrough/src.html week-2-walkthrough/index.html
```

The Wildcat coach, stadium and play diagrams come from `tools/gameplan-kit/` (`cat.js`, `scene.js`, `scene.css`), shared with the Week 2 micro-lecture.
