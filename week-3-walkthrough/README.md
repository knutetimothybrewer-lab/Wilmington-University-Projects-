# Week 3 · The Build Yard

An animated, interactive student walkthrough for **Week 3 of AI Literacy for Educators** (Wilmington University): creating classroom materials across AI models. The theme is an original building-brick world. The teaching brief is the instruction booklet, and each AI model is a builder crew. Students earn 12 bricks on a build plate and finish with a Master Builder certificate they download or screenshot and submit in Canvas.

Nothing is scored and there is no answer reveal. A wrong answer comes back with a clue, then a stronger hint if it's missed again.

- **Live link:** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-3-walkthrough/
- **File:** `week-3-walkthrough/index.html`. One self-contained file with inline CSS and JS, no backend, no tracking.
- **External requests:** only the optional Google Fonts stylesheet.
- **Can't skip ahead:** Next (and the section list, keyboard, and links) stays locked on a page with an activity until that stop is finished. Pages before the first unfinished stop stay open for review.
- **Length:** about 60 minutes. Name and progress are saved only in the student's browser.

## Stops

| # | Stop | Brick activity |
|---|---|---|
| 1 | Four kits: worksheet + key, slide deck, HTML activity, project brief | Open all four kits |
| 2 | Same brief, different crews (models) | Build, then answer why builds differ |
| 3 | Change the blueprint (prompt) | Try all three changes |
| 4 | Compare two builds | Sort six inspection notes |
| 5 | Check the answer key | Flag the two wrong answers |
| 6 | Slide text or a real PowerPoint? | Sort six pieces |
| 7 | Open the exported file | Find four problems |
| 8 | Test the HTML activity on student devices | Try four devices, choose the fix |
| 9 | Project brief: milestones and rubric | Order milestones, pick a scorable rubric row |
| 10 | Project workspaces | Sort six items |
| 11 | The polish routine | Order six steps |
| 12 | Quick review | Answer six questions |

Crews, builds, teachers, and students are fictional; AI outputs are written for teaching. Recheck workspace names and file-export features each term. This is an original design and is not affiliated with any toy brand.

## Editing

Edit `slides.html`, `data.js`, `app.js`, or `src.html`, then rebuild:

```
python3 tools/deck-kit/build.py week-3-walkthrough/src.html week-3-walkthrough/index.html
```
