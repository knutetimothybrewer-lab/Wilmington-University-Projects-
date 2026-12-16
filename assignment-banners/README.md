# Wildcat assignment banners

Wide, short (1000 x 300) animated banners for the top of each assignment and discussion page in Canvas. Each one plays and loops on its own (about 30 to 40 seconds), has no buttons, and shows the WU Wildcat (fierce face, green WU sweater, fists with claws) acting out that assignment: the panel steps through the assignment's parts, the numbered badges on the right check off, and it ends with a stamp before looping. With "reduce motion" on, a banner shows its finished frame without moving. The only outside request is Google Fonts.

All banners share `kit.js` (the Wildcat pictures, the four panel styles and the loop). The Wildcat is the shared 3D model (`wildcat-3d/`), rendered as pictures in `img/`: for each prop (pointer, magnifier, pencil, brick, wrench, dumbbell, roll) an idle, talking and blinking picture, a 5 x 3 set of head-and-eye turns, and one cheer. While the pointer moves over a banner his head and eyes follow it (those pictures load the first time the pointer moves); pointing at the Wildcat himself makes him cheer and bounce. The reading banner works the same way with its own `reading-cat-*` pictures. Each `.html` file is just that banner's text and pictures, passed to `runBanner({...})`. Panel styles: `chalk` (video lessons), `monitor` (AI tool work), `paper` (written work) and `forum` (discussions).

| File | Page |
|---|---|
| `week-1.html` | Week 1 Assignment: Teach Your Students What AI Is |
| `week-1-outline.html` | Week 1 Assignment: Outline a Lesson |
| `week-1-discussion.html` | Week 1 Discussion: What Counts as Intelligence? |
| `week-2-prompt.html` | Week 2 Assignment: Prompt, Ground and Verify |
| `week-2-teach.html` | Week 2 Assignment: Teaching Your Students to Prompt and Verify |
| `week-2-discussion.html` | Week 2 Discussion: Catch the Confabulation |
| `week-3-materials.html` | Week 3 Assignment: Build Your Lesson Materials Kit |
| `week-3-discussion.html` | Week 3 Discussion: Would You Teach With It? |
| `week-4-adapt.html` | Week 4 Assignment: Tune It Up with Accommodations and Modifications |
| `week-4-bias.html` | Week 4 Assignment: Same Prompt, Different Answers |
| `week-4-discussion.html` | Week 4 Discussion |
| `week-5-coach.html` | Week 5 Assignment: Coach, Don't Just Grade |
| `week-5-discussion.html` | Week 5 Discussion |
| `week-6-redesign.html` | Week 6 Assignment: Redesign It for the AI Age |
| `week-6-discussion.html` | Week 6 Discussion |
| `week-7-discussion.html` | Week 7 Discussion |

The Week 7 capstone growth banner lives at `week-7-wildcat/banner.html`.

## Paste at the top of a Canvas page (HTML editor)

```html
<p><iframe src="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/assignment-banners/week-1.html" width="1000" height="300" style="border: 0; max-width: 100%;" title="Week 1 Assignment banner" loading="lazy"></iframe></p>
```

Change the file name in `src` (and the title) for other banners.

## Weekly reading banners (`reading.html?week=N`)

The Wildcat stands on a rug in the Wildcat Library (tall bookshelves, warm lamplight, wood floor) and points at a giant open book. The left page shows that week's reading title, and a speech bubble says "Click here for Week N's reading!". The whole right page of the book is the link ("Click this page to start reading!"): it opens the reading PDF (`readings/week-N.pdf`) in a new tab. To send the click somewhere else, such as a Canvas file link, add `&url=` with that address. The right page glows softly, its corner curls and a page flutters now and then, sparkles drift, and the Wildcat points and talks. On hover or keyboard focus the right page lifts, glows bright and curls its corner, and the Wildcat talks and jabs at it.

```html
<p><iframe src="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/assignment-banners/reading.html?week=1" width="100%" height="460" style="border: 0; width: 100%;" title="Week 1 Reading: click here to open this week's reading" loading="lazy"></iframe></p>

The scene background reaches past the edges, so the banner can fill the full page width (as above) with no bars on any screen size.
```
