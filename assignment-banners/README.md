# Wildcat assignment banners

Wide, short (1000 x 300) animated banners for the top of each assignment and discussion page in Canvas. Each one plays and loops on its own, has no buttons, and shows the same original Wildcat (school green and gold) acting out that assignment. With "reduce motion" on, a banner shows its final frame without moving. One self-contained HTML file each; the only outside request is Google Fonts.

| File | Assignment | What happens |
|---|---|---|
| `week-1.html` | Week 1: Teach Your Students What AI Is | The WU Wildcat (fierce face, green WU sweater, big fists) records a lesson at a chalkboard ("REC" timer), teaching all 8 video topics one by one while the topic badges check off, then the reflection, ending with "READY TO TEACH!" |

The Week 7 capstone banner lives at `week-7-wildcat/banner.html`.

## Paste at the top of a Canvas page (HTML editor)

```html
<p><iframe src="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/assignment-banners/week-1.html" width="1000" height="300" style="border: 0; max-width: 100%;" title="Week 1 Assignment banner: Teach Your Students What AI Is" loading="lazy"></iframe></p>
```

Change the file name in `src` (and the title) for other banners.
