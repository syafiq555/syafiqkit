# In-app preview: what the picture shows {#in-app-preview}

Read this when a picture from `in-app.py` needs reading, or a flag is needed. The command, its prerequisites and when to run it are in `../SKILL.md` § 3 (Preview in the app).

The output greys what TikTok covers, outlines the clear area, labels Tabs, Our words, Buttons and Caption, and shows the caption as TikTok cuts it (two lines, then "more").

On a tall phone TikTok fills a 9:16 post to the screen height and crops about 5% from each side, so text inside a full-width screenshot can sit under the buttons.

Flags:
- `--words-bottom` sets where the post's words end.
- `--picture-x` points a "Picture only" label at a picture under the buttons.
- `--plain` gives the post in the app with no markings.
