# Unbuilt · Sixth edition

[Open Unbuilt](https://davidfreeborn.github.io/Unbuilt/) · [144 matched pairs](https://davidfreeborn.github.io/Unbuilt/verification/changes.html) · [Illustrated audit](https://davidfreeborn.github.io/Unbuilt/verification/) · [Evidence and tests](verification/README.md)

Explore 22 unrealised designs, from the unfinished temple at Bhojpur to a proposed tower in Tokyo Bay. Six designs reached construction in some form. Each model shows one interpretation of the intended exterior.

The [Palace of the Soviets](https://davidfreeborn.github.io/Unbuilt/#soviets) follows the stepped profile and [pointing gesture](https://davidfreeborn.github.io/Unbuilt/?detail=soviets-Statue#soviets) in the 1939 drawings. The [reconstruction notes](research/monuments.md#palace-of-the-soviets) distinguish measured heights from estimated widths. The [cap in the lowered hand](https://davidfreeborn.github.io/Unbuilt/?detail=soviets-Cap#soviets) is described in the 1939 proceedings. The shape of the cap and the way the fingers gather its crown are inferred.

At [The Peak](https://davidfreeborn.github.io/Unbuilt/?detail=peak-Landing#peak), follow the terrace up to the pool, across the [lounge bridge](https://davidfreeborn.github.io/Unbuilt/?detail=peak-Bridge#peak) and around the [drive](https://davidfreeborn.github.io/Unbuilt/?detail=peak-Drive#peak). The reconstructed routes are described in the [audit](verification/README.md#stairs-ramps-and-landings). Both editions in the gallery include the corrections.

For an offline copy, run `npm ci` and `npm run portable`, then open **Unbuilt.html** in Chrome or Edge. It contains the map, models, illustrations, textures, typefaces and notes. Only external source links need a connection. Browsers without WebGL 2 can use the still views and comparison.

The [matched views](https://davidfreeborn.github.io/Unbuilt/verification/changes.html) show the two editions from identical cameras. Choose **Open in 3D** beside a detail to explore it at the same angle and time. **Full view** returns to the whole building. Start with [the palace terraces](https://davidfreeborn.github.io/Unbuilt/verification/changes.html#soviets-Terraces), [the portrait](https://davidfreeborn.github.io/Unbuilt/verification/changes.html#soviets-Face), [the eagle and serpent](https://davidfreeborn.github.io/Unbuilt/verification/changes.html#benard-Nopal), [the lamp bearer](https://davidfreeborn.github.io/Unbuilt/verification/changes.html#crescent-Bearer), [the carved masks](https://davidfreeborn.github.io/Unbuilt/verification/changes.html#bhoj-Shaft), [the fountain](https://davidfreeborn.github.io/Unbuilt/verification/changes.html#hassan-Band) or [the hotel windows](https://davidfreeborn.github.io/Unbuilt/verification/changes.html#attraction-Casements).

[Sculpture comparisons](verification/sculpture.jpg) · [Glass, inlay and terraces](verification/surfaces.jpg) · [Figure and architectural details](verification/fittings.jpg)

![World map and illustrated catalogue](preview.png)

[Tatlin’s glass through the day](verification/tatlin.webp) shows three camera angles at 05:00, 09:00, noon, 17:00, 17:45 and 19:00. The final row shows the same section of truss moving across the panes as the observer moves. [Lighting tests](verification/day-cycle.json)

To build the hosted atlas and its illustrated reviews together, run `npm run pages`. Earlier editions and the standalone HTML remain separate from this repository.

## Exploring a building

Select a miniature on the map or an illustration in the catalogue. On a small screen, **All designs** opens the catalogue. **Design notes** gives the history and sources for the selected building. **Methods & sources** collects the evidence for the whole atlas.

- Drag to orbit, scroll or pinch to zoom and Shift-drag to pan. Double-click a detail to centre it. The pivot follows nearby surfaces and rotation slows at close range.
- Use the arrow keys, plus, minus and Home with the canvas focused. **Move** or W, A, S and D let you travel. E and Q change height.
- **Time of day** changes the sunlight, sky, colour and glazing. The clock follows local solar time on an equinox. Orientation and finishes are illustrative.
- **Person** adds a visitor scaled to 1.70 m. **Find person** takes you close. The figures suggest the proposal’s place and period. [Dress and evidence](research/people.md)
- **Measure** gives the straight-line distance between two points. Select them with the pointer or position the crosshair with Shift and the arrow keys and press Enter.

## Comparing sizes

All 22 buildings appear together at first. The comparison uses a common metre scale even when the overview wraps onto several rows. **Front** is best for heights and **Above** for roof plans. **Enlarge** opens a continuous row. Drag a building to rotate it or focus its name and press the left or right arrow. Enter opens the full model. **Buildings** changes the selection. Choose **Only** beside one building, then add others to compare a smaller group. **Reset** restores all 22.

The height includes the highest finial, sculpture or aerial. Several scales are inferred from drawings. The [audit](verification/README.md) distinguishes geometry checks from historical evidence.

## Building from source

Use Node.js 24 and npm. The project includes the prepared models, photographic assets and maps.

```sh
npm ci
npm run dev
```

These commands build the static site and single-file edition, run local checks and assemble the illustrated report. Browser checks use an installed copy of Chrome.

```sh
npm run build
npm run portable
node tools/verify-assets.mjs
npm run check
npm test > qa/tests.txt
npm run inspect
npm run visitors
node tools/interaction.mjs
node tools/wheel.mjs
node tools/zoom.mjs
node tools/captions.mjs
node tools/transitions.mjs
npm run details
node tools/day-cycle.mjs
```

The browser scripts create the local qa directory. The matched views and measurements also require the dist folder and standalone HTML from the fifth edition. Run the following PowerShell commands from this directory after the tests above. Both editions have an inspection camera in review mode.

```powershell
$env:FIFTH_EDITION = (Resolve-Path -LiteralPath "../Fifth edition").Path
node tools/details.mjs
node tools/stability.mjs
node tools/totals.mjs
node tools/catalogue-speed.mjs
$prior = Join-Path $env:FIFTH_EDITION "Unbuilt.html"
Remove-Item Env:FIFTH_EDITION
foreach ($suffix in @("", "2", "3")) {
  node tools/performance.mjs $prior "fifth$suffix"
  node tools/performance.mjs Unbuilt.html "current$suffix"
}
node tools/report.mjs
node tools/highlights.mjs
node tools/live-details.mjs
```

The 200% zoom check uses a temporary Chrome profile in qa.

## Updating geometry

Register the design in [sites.js](src/sites.js), add the source record in [entries](src/entries/) and construct its exterior and visitor profile in [models](src/models/). Use metres with Y up and positive Z towards the front. The [compiler](tools/bake.mjs) bakes ambient occlusion, groups materials and compresses each mesh. The [plate renderer](tools/plates.mjs) prepares the previews. [Miniatures](tools/miniatures.mjs) makes the comparison meshes.

Use `node tools/bake.mjs tatlin person-tatlin`, `node tools/compact.mjs tatlin`, `node tools/miniatures.mjs tatlin person-tatlin`, `node tools/palette.mjs` and `node tools/reflection-tree.mjs tatlin` for one pair or `npm run models` for the full set. Rebuild both the site and the standalone HTML afterwards. To regenerate the map, place the Natural Earth archives ne_50m_land.zip, ne_50m_lakes.zip, ne_50m_rivers_lake_centerlines.zip and SR_HR.zip in .cache or set MAP_DATA to their directory. Run `npm run map` before rebuilding the Great Globe, which samples the chart for the small views. The large globe uses a separate coastline field. Run `npm run surfaces` with the same map sources and an installed Chrome browser to rebuild this field, the brick bond map and the two filtered reflection environments. Run `node tools/conifer.mjs` to regenerate the cypress atlas.

## Credits

The viewer, geometry pipeline, visitor assets and comparison adapt David Freeborn’s [The world in 1500](https://github.com/DavidFreeborn/World-in-1500). The chart uses [Natural Earth](https://www.naturalearthdata.com/) with the [Equal Earth projection](https://equal-earth.com/equal-earth-projection.html). [Asset credits](public/credits.txt) · [Software notices](public/software-licences.txt) · [EB Garamond licence](public/fonts/OFL.txt)
