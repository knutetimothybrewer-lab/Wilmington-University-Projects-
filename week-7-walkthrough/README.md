# Week 7 · Opening Night

An animated, interactive student walkthrough for **Week 7 of AI Literacy for Educators** (Wilmington University): the capstone, generating and refining a complete lesson with AI. The theme is Opening Night at the theater. The lesson is the premiere, the prompt-and-revision log is the rehearsal notes, the capstone rubric is the critics' review, and the advocacy plan is the curtain speech. Students complete 10 scenes on an applause meter and finish with a Standing Ovation certificate they download or screenshot and submit in Canvas.

Nothing is scored and there is no answer reveal. A wrong answer comes back with a clue, then a stronger hint if it's missed again.

- **Live link (after merge):** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-7-walkthrough/
- **File:** `week-7-walkthrough/index.html`. One self-contained file with inline CSS and JS, no backend, no tracking.
- **External requests:** only the optional Google Fonts stylesheet.
- **Can't skip ahead:** Next (and the section list, keyboard, and links) stays locked on a page with an activity until that stop is finished. Pages before the first unfinished stop stay open for review.
- **Length:** about 50 minutes. Name and progress are saved only in the student's browser.

## Stops

| # | Stop | Activity |
|---|---|---|
| 1 | The first read-through (the teacher must use AI; verify the draft) | Generate a draft, note three problems |
| 2 | Pack the show (the lesson package; no live presentation or pilot) | Sort eleven items |
| 3 | Rehearsal notes: the prompt-and-revision log | Sort six entries: kept, changed, rejected |
| 4 | Give the cast a voice (student agency and accessibility) | Two choices |
| 5 | Preview night (asynchronous peer feedback) | Order five steps |
| 6 | The curtain speech (the four-part advocacy plan; translations checked by a fluent speaker) | Flip four parts, then answer |
| 7 | Recommendations for the house (policy) | Sort seven recommendations |
| 8 | The encore (professional learning plan, protected collaboration) | Two choices |
| 9 | The critics' review (capstone rubric) | Sort six criteria |
| 10 | Final bow | Answer six questions |

Lessons, students, and AI drafts are fictional. Uses the shared kit in `tools/deck-kit/`.

## Editing

Edit `slides.html`, `data.js`, `app.js`, or `src.html`, then rebuild:

```
python3 tools/deck-kit/build.py week-7-walkthrough/src.html week-7-walkthrough/index.html
```
