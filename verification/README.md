# Unbuilt · Sixth edition audit

[Open the illustrated review of all 22 designs](https://davidfreeborn.github.io/Unbuilt/verification/) · [144 matched pairs](https://davidfreeborn.github.io/Unbuilt/verification/changes.html) · [Dimensions and triangle counts](measurements.json)

The collection has 16 proposals that remained on paper or in models and six that reached construction without the full design being realised. It includes six additions to the first edition. An unfinished commission may still change. The model represents a particular design and date.

## Architectural evidence

The design records carry 79 references. Each of the 22 models was reviewed against published material. Where drawings disagree, or the evidence consists of a model or a single rendering, the notes explain the choice. Five heights use specific published totals or sums of published dimensions. For the other 17, the scale depends on interpretation, rounding, or assumptions about a particular version. The app shows rounded heights and explains uncertainty under Methods and sources. The technical measurements retain more digits for reproducibility.

| Studies | Review |
| --- | --- |
| Newton, Tatlin, Palace of the Soviets, Metropolitan Cathedral, Volkshalle, The Illinois | [Elevations, structure and detail](../research/monuments.md) |
| Crescent Opera House, Governor’s Palace, City in the Air, Hotel Attraction, Museum of Modern Art, Federal Legislative Palace, Columbus Memorial Lighthouse | [Plans, maquettes and scale](../research/modern.md) |
| Great Mosque of Hassan, Bhojeshwar Temple, Great Globe, Australian Capitol, Mount Fuji Memorial, The Peak, Sky Mile Tower | [Alternative versions, profiles and analogues](../research/visions.md) |
| National Assembly in Ouagadougou and National Cathedral in Accra | [Measured sections and assumed bay spacing](../research/africa.md) |
| Baghdad, Tatlin and Berlin | [Sculpture, joints and metalwork](../research/craft.md) |
| Moscow | [Portrait, lettering and references](../research/soviets.md) |
| Baghdad and Berlin | [Sculpture and relief](../research/sculpture-fifth.md) |
| Rabat, Bhojpur and Mexico City | [Carved and cast ornament](../research/visions-fifth.md) |
| Mexico City and Baghdad | [Eagle, serpent and lamp bearer](../research/sculpture-sixth.md) |
| Rabat and Bhojpur | [Inlays and integral carvings](../research/visions-sixth.md) |
| Visitors | [Construction, dress references and uncertainty](../research/people.md) |

## Graphics and geometry

The [144 matched pairs](https://davidfreeborn.github.io/Unbuilt/verification/changes.html) compare editions five and six with identical camera positions, field of view, targets and solar time. Chrome rendered each edition with its own viewer at the same viewport with the controls hidden. The captures are WebP at quality 94. The [coordinates](details/cameras.json) also drive **Open in 3D** in the gallery. Screen proportions can alter the crop.

The full files contain 15,502,656 building triangles and 1,484,492 visitor triangles. This count includes closed cypress silhouettes for the plates. The viewer replaces those silhouettes with five instanced crown forms. The comparison uses simplified meshes.

| Close view | Sixth edition |
| --- | --- |
| [Newton’s foliage](changes.html#newton-Tips) | The outer shoots carry lateral twigs, overlapping scale leaves and little woody cones. Thin tips resolve continuously over the last few metres. The denser interior uses folded cutouts. |
| [Tatlin’s joints](changes.html#tatlin-Pin) | Rolled sections, bevelled joints and shaped rivet seats replace intersecting bars. The joints and bearing design are inferred. |
| [Palace of the Soviets](changes.html#soviets-Eyes) | Both editions now show the [pointing gesture](changes.html#soviets-Sleeve) and [profile](changes.html#soviets-Statue) from the 1939 sections. The tests measure the widths of the three drums, the fingertip, the lowered arm, the [cap](changes.html#soviets-Cap), the position of the cap relative to the fist, contact between the fingers and the folded crown, and the position of both shoes on the pedestal. A continuous sculpted surface joins the shirt, tie and lapels. The drum terraces have a single masonry roof and open-ended glazing below. All eleven scrolls have relief lettering. The six Latin-script inscriptions use modern approximations. |
| [Berlin](changes.html#volkshalle-Palm) and [Baghdad](changes.html#crescent-Chasing) | Undercut leaf capitals and overlapping rows of feathers articulate the hall. The new hands follow the curve of the sash and the base of the lamp. The sleeves taper towards the turned cuffs. |
| [Rabat](changes.html#hassan-Chutes) | Contiguous cells of enamel and gold form the wall of the bowl. Eight fluted nozzles direct narrowing streams into the basin. Submerged tiles, impact spray and jets represent one imagined instant. The number of spouts and design of the fittings are conjectural. |
| [Bhojpur](changes.html#bhoj-Shaft) and [Mexico City](changes.html#benard-Nopal) | Closed stone reliefs follow the curve of the temple shafts. The new eagle grasps a serpent above a prickly pear. Its pedestal is 2.48 metres shorter to retain the model height of 65 metres. The studies in the research folder identify the comparanda and the limits of the drawings. |
| [Canberra](changes.html#capitol-Coping) | A continuous moulded bed supports the weathered copper covers. The stone profile, slope and seams are inferred. Each hanging fitting has a stepped face, raised edges and a recessed setting. The reliefs inside the lozenges are conjectural. |
| [Hotel Attraction](changes.html#attraction-Casements) and [Columbus lighthouse](changes.html#melnikov-Ramp) | The hotel has planar glass with stone returns and fitted metal frames. Folded joints close the space between the lighthouse panels. These construction details are interpretations. |

## Glass and water

In the fourth edition, a few camera rays chose one dominant reflective plane. Brightness varied at random from one simulated room to another. This led to a chequered pattern at night and the abrupt loss of reflections on a turn.

All 19 studies with glazing now use the same per-pixel ray calculation on every pane. The reflected structure stays available outside the camera frame. The rays use the same sky photographs, sun direction, horizon and dusk transition as the main view. No screen samples or previous frames select a façade. Water has separate views of the scene above and below the surface, so looking at a pool leaves nearby glazing active.

A spatial index prepared with each building targets 65,000 opaque triangles, or 90,500 at Tatlin. It groups small connected surfaces by mean face area so that a cut through the index can retain both halves of an isolated quad. The worker reconstructs their vertices and colour from the actual mesh. The retained faces represent 91.3% to 100% of the eligible triangle area across these models. This measure includes hidden surfaces and does not measure accuracy at a given camera. The approximation omits small fittings, people, foliage and further bounces between panes. Indirect lighting, ground colour and transmission through glass are simplified. The light in a glazed building represents a diffuse interior. The scale chart keeps its separate neutral lighting.

[Three views of Tatlin’s glass](tatlin.webp) show the same sweep under six lighting conditions. From top to bottom the times are 05:00, 09:00, 12:00, 17:00, 17:45 and 19:00. See also the [matched night view](changes.html#tatlin-Evening).

[Lighting results](day-cycle.json) cover the 57 selectable quarter hours on all 22 models, or 1,254 model and time combinations. The test reads every seventh pixel after rendering, compares night and noon, then returns to 19:00 and measures mean absolute RGB differences on a 0–255 scale. Two additional 31-position sweeps move across Tatlin and Sky Mile at 19:00. In the final run the night view returned with zero measured difference in all 22 studies. The numeric test checks for blank frames, failed light changes and failure to restore the same frame. It cannot detect every visual artefact. The geometry test separately compares spatially culled intersections with a full search of the retained triangles.

## Stairs, ramps and landings

The original framing and height checks missed breaks in walking surfaces. The new tests cover selected approaches in all 22 designs. The [route tests](../tests/routes.test.mjs) read the compressed models used by the viewer. They measure successive floor levels along the approach and across the landing. Where a straight flight meets a curved wall, traces near the margins reveal problems a centreline can miss.

* **Hong Kong** · The [pool stair](changes.html#peak-Landing) previously ran beyond the terrace. The extended landing joins the club doors. The [bridge](changes.html#peak-Bridge) meets an entrance in the round lounge and the [drive](changes.html#peak-Drive) meets two garage thresholds. The [Peak checks](../tests/peak.test.mjs) sample the bearing surface, 28 risers, room to turn, pool walks, bridge joints, front steps and approach to both garages. [Hadid’s account](https://www.pidgeondigital.com/talks/to-a-new-modernism/play/) establishes the decks and ramps. The exact circulation routes are inferred.
* **Paris** · At [Newton’s cenotaph](changes.html#newton-Approach) the steps clear the circular rim and both passages open at terrace level. The [Great Globe](changes.html#globe-Steps) has a level connection across the width of each flight. The upper end now has a guarded [lookout](changes.html#globe-Lookout).
* **Rabat** · The terrace links all eight [side thresholds](changes.html#hassan-Side) with the approach stairs. Rays test the routes and the southern grade.
* **Berlin** · [Cross sections](../tests/berlin.test.mjs) through the [portico](changes.html#volkshalle-Portico) check 34 shafts, column spacing and clear height.
* **New York and Baghdad** · [Junction checks](../tests/junctions.test.mjs) cover the hotel’s [rail returns](changes.html#attraction-Balcony), [entrances](changes.html#attraction-Entrance) and scale model ribs, and four [arch openings](changes.html#crescent-Socket) in the opera house glazing.
* **Canberra, Mexico City and Chandigarh** · The [Capitol](changes.html#capitol-Landing), [Federal Legislative Palace](changes.html#benard-Threshold) and [Governor’s Palace](changes.html#governor-Threshold) have continuous top treads at the approaches. On the [roof terrace](changes.html#governor-Roof) in Chandigarh the guardrail turns at either side of the stairs.
* **Santo Domingo** · Both [flights](changes.html#melnikov-Stairs) clear the projecting ledges. The [spiral](changes.html#melnikov-Spiral) clears the porch and the glazing follows the taper of the wall.
* **Tokyo** · In City in the Air, the two [elevated walkways](changes.html#air-Bridge) now meet doors in the shafts at each end. Their frames and thresholds are interpretations.
* **Ouagadougou** · The [summit](changes.html#ouaga-Summit) carries the stair to a level walk around the opening. Garden stairs meet their terraces.

The checks establish contact and clearance at sampled points. They cannot establish a complete interior route, dimensions missing from the drawings or compliance with present-day building codes.

## Motion at the surface

[Motion measurements](stability.json) cover nine matched moves in both editions. Each moves the camera and target together across 21 frames at a fixed solar time. The per-frame horizontal shift is 0.0071% of the distance to the target. The vertical and depth shifts are −0.38 and 0.13 times that horizontal step. The render buffer was 1,514 × 948 pixels.

The test looks at three consecutive frames at each pixel. It counts a reversal when the same red, green or blue channel rises and falls, or falls and rises, by at least 12 levels on both steps. The rate is per million pixel triplets. The last two columns count the subset with both changes at least 45 levels on a scale of 0 to 255. Repeated events at one pixel count separately.

| Move | Fifth rate | Sixth rate | Fifth severe | Sixth severe |
| --- | ---: | ---: | ---: | ---: |
| [soviets-Terraces](changes.html#soviets-Terraces) | 617.52 | 327.76 | 25 | 21 |
| [soviets-Sleeve](changes.html#soviets-Sleeve) | 110.16 | 32.31 | 12 | 17 |
| [hassan-Inlay](changes.html#hassan-Inlay) | 1897.57 | 273.67 | 22,165 | 200 |
| [hassan-Chutes](changes.html#hassan-Chutes) | 1905.97 | 180.71 | 20,399 | 73 |
| [hassan-Band](changes.html#hassan-Band) | 1745.31 | 267.25 | 18,286 | 205 |
| [hassan-Spouts](changes.html#hassan-Spouts) | 296.99 | 224.27 | 834 | 65 |
| [attraction-Casements](changes.html#attraction-Casements) | 9.57 | 17.56 | 1 | 2 |
| [attraction-Jambs](changes.html#attraction-Jambs) | 1.25 | 0.62 | 0 | 1 |
| [tatlin-Evening](changes.html#tatlin-Evening) | 29.04 | 23.51 | 1 | 1 |

The two Moscow moves were repeated with the corrected model in both editions. The hand view had fewer reversals overall in the sixth edition and five more at the severe threshold. The frontal hotel view has a higher rate with the added frame edges. Geometry tests check the central pane separately for a single reflection normal. Small reversals can occur on fine trim even without overlapping surfaces. The method cannot distinguish all samples on a passing highlight from depth flicker. The counts apply to these views and this hardware.

## Performance

Timing runs predate the sculpture and access corrections. The file sizes and geometry totals below refer to the corrected editions.

[Timings and raw results](performance.json) include three runs per edition in separate headless Chrome processes on this Windows laptop, using the RTX 4070 Laptop GPU, a 1366 × 820 viewport, device scale 1 and offline mode. Each process opened the self-contained HTML and awaited the document fonts. The time to read and parse the HTML itself is excluded. The operating system and graphics driver caches were left in place. Each edition prepared its own assets as usual.

| Measurement in milliseconds | Fifth edition | Sixth edition |
| --- | ---: | ---: |
| First model, Newton | 1,750 | 1,467 |
| Next three model opens | 233 | 255 |
| Return visits | 52 | 40 |
| Whole building frame interval, 95th percentile per drag | 17.05 | 16.9 |
| Close-up frame interval, 95th percentile per drag | 16.9 | 17 |
| Close-up pointer dispatch, 95th percentile per drag | 0.2 | 0.2 |

The standalone file fell from 134.2 MB to 121.5 MB. The timing samples below predate the latest entrance and gallery corrections. The first model ranged from 1,095 to 2,010 ms in the fifth edition and from 1,138 to 1,920 ms in the sixth. Three repetitions on one machine cannot establish a general speed comparison. The median opening time across all 22 models in the separate website test was 246.5 ms.

Model timings run from changing the URL fragment to the animation callback observing a submitted 3D frame. GPU presentation and monitor latency are outside this measurement. The sequence was Newton, Tatlin, Palace of the Soviets, Liverpool, then the palace, Tatlin and Newton again. For each of the first four models the test drags over 44 animation callbacks, then starts at eye level, applies seven wheel increments and repeats the drag. Each drag uses a real pointer press followed by scripted moves on the canvas. The three movement rows give medians of 12 per-gesture percentiles. Browser timers have limited precision. The distant view was already near the 60 Hz refresh interval.

Exact copies of vertices are now shared when positions, normals, baked colours and any required texture coordinates agree. Models with entirely world-space materials use 12 bytes per packed vertex instead of 16. Across the full building files, [decoded vertex and index arrays](totals.json) together total 524.6 MB, down from 638.7 MB. These are summed array lengths across the collection. They exclude photographs, texture memory, reflection and picking indices, render targets and the application itself. The renderer loads one full building at a time. Local lighting passes on sculpture and stone relief add detail to the baked vertex colours without additional scene draws.

A separate [catalogue test](catalogue.json) activated the link for each of the eight rebuilt designs after giving it keyboard focus for 550 ms. Each edition ran three times in a fresh offline Chrome process per run, with a 1,100 ms wait on the opening map. The median across 24 activations per edition fell from 269.5 to 47 ms. Timing starts at activation and excludes the pause, during which the new viewer can fetch and decode the selected model. The median for immediate switches to the three uncached designs in the first test rose from 233 to 255 ms. The two tests have different samples and entry paths.

The viewer reuses a graphics context, decodes geometry on workers, keeps a bounded cache of decoded arrays and loads the visitor only on request. A hierarchy of bounding boxes rejects triangle groups outside the ray. The final picks use full-resolution triangles. The initial camera fit also uses this hierarchy to skip geometry inside the established silhouette. On a desktop with a pointer the offline viewer can decode a design after a 155 ms pause over its link. A visit adopts any matching work in progress. The render target has a fixed size throughout a gesture. The wheel integrates changes in log distance with a 44 ms time constant and cancels the remaining motion on reversal, preset or drag. Reduced motion uses direct changes. The [wheel test](wheel.json) sent a burst of 14 wheel events to six models and followed each through 48 animation callbacks. It observed one canvas size, no new requests or renderbuffer allocations and no unexpected reversals on those paths. Each run also tested a reversal and a reset during motion.

A separate desktop run at 1440 × 900 visited every design, opened the fitted comparison and switched rapidly through nine designs while earlier requests were in flight. The test also left a figure request in progress. Of 401 observed animation callbacks, none showed a still plate or an incomplete visible model canvas. One viewer canvas served the entire run. A plain loading field may be visible before the first frame. Browsers without WebGL can still open the drawings.

## Verification and limitations

The [caption check](../tools/captions.mjs) runs at 14 emulated viewport sizes in Chrome, both with WebGL and with the still drawings. It checks all 22 links, their bounds, collisions and the height labels. The [844 × 390 landscape view](compare-landscape.png) uses two rows at one scale.

[99 passing tests](tests.txt) cover decoded geometry, catalogue consistency, heights, home framing, comparison meshes, the sun path, camera sensitivity, tree instances, reflection bounds and ray intersections against the standard Three.js implementation. The [asset check](../tools/verify-assets.mjs) compares all 258 embedded files with their source and static site equivalents, including comparison models and drawings. The regression tests include 3,960 rays at the joints in the lighthouse wall, 3,600 probes across the fountain inlay, the absence of horizontal glass triangles on the palace and the orientation of one hotel pane. The gallery check matched all 144 links to the camera list. It opened 34 in the portable viewer, checked their distances and clocks and returned each to full view. The [browser audit](audit.json) recorded no page errors or automated accessibility violations in the tested views. Checks included the nested static site, offline HTML, reduced motion, touch emulation, keyboard input, measuring, fullscreen, comparison selection, overlay, switching views and the non-WebGL fallback.

In the [camera test](interaction.json), a 100 px drag turned the model through 32.75° at full view and 7.97° close up on Newton, the Governor’s Palace and Sky Mile Tower. [Tatlin through the day](time.png) shows eight clock settings.

[Opening views](designs.png) · [Eye level](eye.png) · [Late afternoon](evening.png) · [Visitors](visitors.png) · [Desktop comparison](compare.png) · [Phone viewer](phone.png) · [Native 200% zoom](zoom-native-tatlin.png)

These are real-time architectural interpretations. A single drawing cannot settle the form of an unseen elevation. The sculptures, trees and visitors still show modelling conventions at very close range. Fine stairs, roof joints and the repeated floors of tall towers can alias at small image sizes. The tests sample particular angles, paths and equipment. They cannot rule out every intersection, prove photographic accuracy or predict the speed on a phone. No independent architectural sign-off or physical phone and screen-reader trials were undertaken.
