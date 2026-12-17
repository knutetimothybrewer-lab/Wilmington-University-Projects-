# Week 6 · The Skyline Job

An animated, interactive student walkthrough for **Week 6 of AI Literacy for Educators** (Wilmington University): teaching students to use AI, and designing AI-resistant and AI-supported assignments. The theme is a realistic construction site where the jobs keep getting bigger (a garden shed, a school, a 60-story tower, The Spire). Power tools are AI: they make a skilled builder faster, but they can't build anything on their own. The permit and sign-off stand for AI disclosure, and the blueprints stand for copyright. Students pass 9 inspections, raising a building floor by floor, and finish with a Master Builder's License they download or screenshot and submit in Canvas.

Nothing is scored and there is no answer reveal. A wrong answer comes back with a clue, then a stronger hint if it's missed again.

- **Live link (after merge):** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-6-walkthrough/
- **File:** `week-6-walkthrough/index.html`. One self-contained file with inline CSS and JS, no backend, no tracking.
- **External requests:** only the optional Google Fonts stylesheet.
- **Can't skip ahead:** Next (and the section list, keyboard, and links) stays locked on a page with an activity until that stop is finished. Pages before the first unfinished stop stay open for review.
- **Length:** about 50 to 60 minutes. Name and progress are saved only in the student's browser.

## Stops

| # | Stop | Activity |
|---|---|---|
| 1 | The tool can't build alone (when AI does the thinking students need to practice) | Try three framing demos, sort six uses |
| 2 | Red-tag it: verify AI output (myth, outdated fact, fabricated citation) | Find three problems |
| 3 | File the permit: disclose and cite AI use | Two choices |
| 4 | Two blueprints: AI-resistant vs. AI-supported | Flip both, then answer |
| 5 | Redesign the job both ways | Sort seven upgrades (the tower rises) |
| 6 | Post the site rules (student-facing AI rules) | Sort six rules |
| 7 | Who owns the blueprints? (rights to upload) | Sort six uploads |
| 8 | Can AI-made work be copyrighted? (U.S. Copyright Office) | Two choices |
| 9 | Final walk-through | Answer six questions |

Students, assignments, and AI answers are fictional. Copyright guidance and citation formats change; recheck them each term. Uses the shared kit in `tools/deck-kit/`.

## Editing

Edit `slides.html`, `data.js`, `app.js`, or `src.html`, then rebuild:

```
python3 tools/deck-kit/build.py week-6-walkthrough/src.html week-6-walkthrough/index.html
```
