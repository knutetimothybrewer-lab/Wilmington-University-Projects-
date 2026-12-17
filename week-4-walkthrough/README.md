# Week 4 · The Custom Garage

An animated, interactive student walkthrough for **Week 4 of AI Literacy for Educators** (Wilmington University): using AI to adapt lessons for IEP and 504 accommodations, and auditing AI tools for access. The theme is a custom garage that builds supercars and lifted trucks. The finish line is the learning goal: an **accommodation** changes how the driver reaches the same finish line, and a **modification** moves the finish line. Students sign off 13 jobs on a gauge and finish with a Master Mechanic certificate they download or screenshot and submit in Canvas.

Nothing is scored and there is no answer reveal. A wrong answer comes back with a clue, then a stronger hint if it's missed again.

- **Live link (after merge):** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-4-walkthrough/
- **File:** `week-4-walkthrough/index.html`. One self-contained file with inline CSS and JS, no backend, no tracking.
- **External requests:** only the optional Google Fonts stylesheet.
- **Can't skip ahead:** Next (and the section list, keyboard, and links) stays locked on a page with an activity until that stop is finished. Pages before the first unfinished stop stay open for review.
- **Length:** about 70 minutes. Name and progress are saved only in the student's browser.

## Stops

| # | Stop | Activity |
|---|---|---|
| 1 | Same finish line (accommodation vs. modification) | Try the race fixes, then answer |
| 2 | Shop orders: accommodation, modification, specially designed instruction | Sort seven orders |
| 3 | Turn a fictional 504 plan into material changes (steps, guided notes, slides) | Three choices |
| 4 | Who decides? AI drafts, the IEP or 504 team decides (IDEA) | Sort six jobs |
| 5 | Slide accessibility tune-up | Apply five fixes |
| 6 | UDL for every student | Flip three principles, then answer |
| 7 | Inspect an AI tool: screen reader, keyboard, captions, reading level, representation, access | Find six problems |
| 8 | Who benefits: bias, home language, culture, internet access | Three cases |
| 9 | Training data in, patterns out: machine learning, training data, amplified bias, adjusting after training | Set the fuel mix, run three tests, then answer |
| 10 | Same prompt, three engines: three fictional models answer the same prompts | Find nine problems, fill the comparison table, answer two |
| 11 | Assistive technology parts catalog | Install four parts, then answer |
| 12 | Social, emotional, and behavioral supports (never diagnose, label, or monitor) | Sort six uses |
| 13 | Final inspection | Answer eight questions |

After the certificate and the lab, a slide introduces the separate Week 4 assignment, **Same Prompt, Different Answers** (spotting bias across AI tools).

Students, plans, apps, and the three AI models are fictional. Vehicles and characters are original designs and don't represent any real brand. Uses the shared kit in `tools/deck-kit/` (engine, `walk.js` progress and certificate, `figures.js` animated characters).

## Editing

Edit `slides.html`, `data.js`, `app.js`, or `src.html`, then rebuild:

```
python3 tools/deck-kit/build.py week-4-walkthrough/src.html week-4-walkthrough/index.html
```
