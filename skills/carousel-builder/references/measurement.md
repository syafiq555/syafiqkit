# How the checks measure {#measurement}

Read this when a check result looks wrong or a borderline slide needs judging. The thresholds per platform are in `presets.md`; what to change on a slide is in `../SKILL.md` § 3.

The checks measure on each text run's line box, a little taller than the ink, so a line touching a band edge fails slightly early. Cap height uses the loaded font's real `H` height times any CSS scale. Contrast is WCAG (4.5:1, or 3:1 at a cap height of 40 px or more) against the nearest solid background; text over a background image or gradient is not judged, so look at it yourself.
