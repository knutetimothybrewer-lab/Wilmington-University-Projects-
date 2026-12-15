# Week 5 · The Swole Academy

An animated, interactive student walkthrough for **Week 5 of AI Literacy for Educators** (Wilmington University): AI for feedback, grading, study buddies, progress monitoring, and detection. The theme is an over-the-top, funny gym. AI is the spotter, not the head coach. The gym's **Juice-O-Meter 9000** tries to catch lifters using cartoon Super Juice or foam plates, flags honest lifters, and misses a cheater, to show that a detector score is never proof. Students fill a plate rack with 11 sets and finish with a Head Coach certificate they download or screenshot and submit in Canvas.

Nothing is scored and there is no answer reveal. A wrong answer comes back with a clue, then a stronger hint if it's missed again.

- **Live link (after merge):** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-5-walkthrough/
- **File:** `week-5-walkthrough/index.html`. One self-contained file with inline CSS and JS, no backend, no tracking.
- **External requests:** only the optional Google Fonts stylesheet.
- **Can't skip ahead:** Next (and the section list, keyboard, and links) stays locked on a page with an activity until that stop is finished. Pages before the first unfinished stop stay open for review.
- **Length:** about 60 minutes. Name and progress are saved only in the student's browser.

## Stops

| # | Stop | Activity |
|---|---|---|
| 1 | Spot the AI's scores (rubric-aligned suggested scores; teacher decides) | Keep or override three scores |
| 2 | Coach talk: useful vs. junk feedback | Sort six comments |
| 3 | Build a training partner (study buddy settings) | Pick three settings, watch the chat, answer |
| 4 | The Juice-O-Meter 9000 (false positives, false negatives, detector bias) | Scan four lifters, check evidence, answer |
| 5 | Fair play: respond to a detector flag | Order five steps |
| 6 | Train for the goal (align items to measurable objectives) | Two choices |
| 7 | Find the foam plates (accessibility, bias, validity, reliability) | Find four flawed items |
| 8 | The stat board (synthetic progress-monitoring data) | Sort six AI claims |
| 9 | Measurable IEP goals | Flip four parts, two choices |
| 10 | The judges' table (grades, misconduct, eligibility, placement) | Sort seven jobs |
| 11 | Final set | Answer six questions |

Lifters, students, work samples, and data are fictional or synthetic. Detector research: Liang et al. (2023), *Patterns*; Turnitin instructor guidance. Recheck detector guidance each term. Uses the shared kit in `tools/deck-kit/`.

## Editing

Edit `slides.html`, `data.js`, `app.js`, or `src.html`, then rebuild:

```
python3 tools/deck-kit/build.py week-5-walkthrough/src.html week-5-walkthrough/index.html
```
