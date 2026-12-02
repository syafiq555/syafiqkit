# three.js r187 (vendored)

Unmodified copies of `build/three.module.js` and `build/three.core.js` from the npm package `three@0.187.0` (MIT, `LICENSE` beside them). `three.module.js` imports `./three.core.js`, so copy both files together.

Used by `skills/_shared/scripts/device3d.js`, which `motion-clip`'s `film.html` and `product-still`'s `still.html` load. Those pages are served from the work folder only, so copy `three.module.js`, `three.core.js` and `device3d.js` into that folder.

| File | sha256 |
|---|---|
| three.module.js | 104f56145899722094556490d787aae0617cc2fc3382f31df02d724ea1aee341 |
| three.core.js | 613e370f76638fdef83926642bf256dc9615684922de1ce1f63a8583e5d78578 |

No minified build ships in the npm package since r169, and these are not re-bundled, so the files match the package byte for byte. Upgrade by replacing both files from a newer `npm pack three@<version>`, update this table, then rerun `motion-clip`'s 3D demo `check`.
