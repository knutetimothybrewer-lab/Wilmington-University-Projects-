# Week 6 · Signal & Shadow

An interactive, self-explanatory presentation for **Week 6 of AI Literacy for Educators** (Wilmington University): what goes into an AI tool, what never does, and who must stay in charge.

- **File:** `week6/index.html`. It is a single self-contained file with inline CSS and JS, no build step, no backend, no tracking, and no analytics.
- **External requests:** only the optional Google Fonts stylesheet (Orbitron and Atkinson Hyperlegible). If a school network blocks it, system fonts take over and nothing breaks.
- **Length:** 32 slides, about 25 minutes including the activities.
- **Data:** nothing about the viewer is saved or sent. The only browser storage is a Calm mode preference, which is optional and wrapped in try/catch.

## Publish on GitHub Pages

1. Commit `week6/index.html` (and this README) to the repository's default branch, usually `main`, by merging the pull request or pushing directly.
2. On GitHub, open the repository, then go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Choose **Branch: `main`** and **Folder: `/ (root)`**, then click **Save**. If Pages is already turned on for this repository (for the course welcome page), skip this step.
5. Wait one to two minutes, then refresh the Pages settings screen. It shows the site's address.

### Resulting URLs

The URLs follow this pattern:

```
https://<github-username>.github.io/<repository-name>/week6/
```

For this repository:

```
https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week6/
```

GitHub Pages URLs are case-sensitive after the domain, so the repository name must match exactly, including the trailing hyphen.

**Deep links** jump straight to a slide. Add `#s` plus the slide number, for example:

```
https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week6/#s24
```

The file also works when opened directly from disk (double-click `index.html`).

## Using it

- **Move:** use the arrow keys, Page Up/Down, Home/End, the Back/Next buttons, or swipe on a tablet. Enter also advances when a slide's title has focus.
- **Sections:** the menu at the top right jumps to any slide.
- **Key terms:** a searchable plain-language glossary, available from every slide.
- **Calm mode:** turns off rain, glow, scanlines, and motion. It turns on automatically when the device asks for reduced motion.
- **Full screen:** use the Full screen button (top right), the "Present full screen" button on the title slide, or press **F**. Press **Esc** or **F** again to leave. The button only appears in browsers that support full screen. iPhones don't allow it, but iPads, Chromebooks, and desktop browsers do.
- Every activity has a skip or show-answers option, and every drag-and-drop also works by clicking or with the keyboard.

## Slide map

| # | Slide | # | Slide |
|---|---|---|---|
| 1 | Title | 17 | Human in the loop (step-through diagram) |
| 2 | Roadmap | 18 | Case 1: The IEP shortcut |
| 3 | The 30-second shortcut | 19 | Case 2: The auto-grader |
| 4 | The data journey | 20 | Case 3: The risk-flag list, plus the ethics connection |
| 5 | "Not used for training" (four lanes) | 21 | The S.I.G.N.A.L. check |
| 6 | Policy decoder | 22 | Tool scorecard |
| 7 | Consumer vs. education vs. enterprise | 23 | Spot the red flags |
| 8 | Red / yellow / green sorter | 24 | Big Debate A: How did we get here? |
| 9 | FERPA in plain language | 25 | Big Debate B: Who owns the knowledge? |
| 10 | IDEA, IEPs, and 504 plans | 26 | Big Debate C: Who's collecting the data? |
| 11 | Can I share this? | 27 | Big Debate D: Where do you stand? |
| 12 | De-identification | 28 | Big Debate E: So what can I do? |
| 13 | Copyright basics | 29 | Digital responsibility pledge |
| 14 | Can I upload this? | 30 | This week's work |
| 15 | AI never decides | 31 | Key takeaways and self-check |
| 16 | Help, assist, or decide? | 32 | Sources and further reading |

## Editing

All on-slide activity content (scenarios, answers, explanations, glossary) lives in the `CFG` object and the `GLOSSARY` list in the first `<script>` block, so you can change wording without touching the engine. The slide text itself is plain HTML inside the `<section class="slide">` elements.

*General education, not legal advice. All people, students, tools, and policy snippets in the presentation are fictional.*
