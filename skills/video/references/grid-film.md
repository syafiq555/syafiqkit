# Labelled grid and camera path {#grid-film}

Two short silent films that teach camera choices: many variations playing at once, each named, so a viewer compares them and saves the post; or one clip with a top view under it showing where the camera went. `scripts/grid_film.py` builds both from clips you already have (needs `ffmpeg`, `numpy` and `Pillow`; check with `python3 -c "import numpy, PIL"`), so it spends no video credit of its own.

A grid teaches when one thing changes from tile to tile (the move, the angle, the light) and the rest stays, since a viewer cannot tell which of two changes made the difference. Keep the character and place the same, and show their pictures under the grid. A starting point is 12 tiles in 3 columns with loops of 3 to 6 seconds; check a frame at phone size.

## Making the tiles {#tiles}

With no clips yet, each tile is its own generation: one prompt per tile that changes only the named thing (📖 `prompt-recipe.md#names`), with the same character and place pictures attached to all of them (`#bible` in that file). Twelve tiles are twelve paid generations or more, so price them and get the user's yes before the first one (📖 `ai-film.md`).

```
python3 <skill>/scripts/grid_film.py spec.json still.png --at 1.5    # look at one frame first
python3 <skill>/scripts/grid_film.py spec.json out.mp4
```

## Spec {#spec}

File names are read from the spec's own folder. A tile's `file` is a clip (looped to the length) or a still. Tiles are cropped to fill; an ingredient picture is a still, shown whole.

```json
{
  "title": "12 camera moves",
  "seconds": 6,
  "tiles": [
    {"file": "dolly-in.mp4", "label": "Dolly in"},
    {"file": "arc.mp4", "label": "Arc shot",
     "path": {"subject": [0.5, 0.5], "points": [[0.15, 0.8], [0.3, 0.3], [0.7, 0.3]]}}
  ],
  "ingredients": [{"file": "character.png", "label": "Character"}]
}
```

| Key | Default |
|---|---|
| `size` | `[1080, 1920]` |
| `fps`, `seconds` | 30, 6 |
| `columns` | 1 for one tile, 2 up to four, else 3 (4 on a square or wide frame) |
| `aspect` | tile width over height, 1.4; clips are cropped to fill |
| `colours` | `bg`, `ink`, `accent` (the label and subject colour) |
| `font` | a `.ttf` path; else a system bold font |
| `top`, `bottom`, `side` | margins in pixels (8%, 12%, 4%); widen them to a platform's covered zones (📖 `../../_shared/references/short-video.md#rules`) |

`path` is drawn from above in a square: `[0, 0]` is top left, `subject` is what the camera looks at, and the camera travels `points` over the whole film, nose towards the subject. With one tile the drawing sits under the clip; in a grid it sits in the tile's top right corner over the clip and is small, so give it to one or two tiles whose subject is not there. The path is drawn by hand from what you asked the model for, so watch the clip and check that the camera did that before drawing it: a diagram of a move the clip did not make teaches the wrong thing.

## Finishing {#finish}

Skip `render.mjs check` and `verify`, which need a story film. Look at a `--at` frame, then watch the whole `.mp4`: every label reads, no tile is frozen or cropped past its point, and each clip does what its label says. The script writes no sound; add music only when asked (the main skill's step 4), then deliver as in `deliver.md#share-copy`.
