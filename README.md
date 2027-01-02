# Cheonri · 천리

[cheonri.app](https://cheonri.app) · [Design notes](DESIGN.md)

Walk from the village into the woods, cross the river to the school or climb the western mountains. Use WASD or the arrow keys to walk and drag to rotate horizontally or tilt vertically. Scroll to zoom. On touchscreens, drag with one finger to walk, drag with two to look around and pinch to zoom. The circular arrow restores the opening camera. Walking follows the camera. Reload to resume your walk with guidance paused.

On a steady one-finger walk, the camera gently turns toward your path after 1.2 seconds. A single drag can shift the view up to 25 degrees without steering your character. Lift and drag again to walk relative to the new view. Guided walks can follow longer bends. Camera gestures take priority. Keyboard walking, landscape view and the system reduced-motion preference keep automatic turning off.

## Dialogue

Tap **Talk** or press **E** near a villager. Choose Slow, Normal, Fast or Instant beside the speaker’s name. The game remembers your choice on this device. The playground saves its own preference. Reduced motion defaults to Instant.

Tap the dialogue or press **Space**, **Enter** or **E** to reveal the rest of a sentence. A separate tap chooses a reply.

## Work and travel

Ask Mother **Who needs help on the road?** Follow the lane east to Yeon just past the kiln. At the paper yard, sort sheets between 07:00 and 17:00 for two coins and an hour of game time. Carry paper to Yun at the seodang for five coins, then bring practice sheets back to Yeon for three. Each job pays once per game day. A parcel stays with you overnight.

Follow the arrow or use the walk button near the lane. A tap starts an ordinary walk, so you can turn the camera, stop, or steer manually. The companion follows your trail. The world clock keeps running. Reloading restores your position and your parcel, with guided walking paused. Try **Bridge steps**, **Pine bridge**, **Yeon 7h** and **Yun 6h** in the playground.

- `crossings.ts` defines the east–west road, surface height, stair dimensions and barriers. `bridge.ts` builds a single mesh from the same dimensions. The camera follows a continuous slope through the tread centres. Characters sample the surface at their own positions.
- `travel.ts` validates saved positions and walks connected paths. The village buildings, residents and fixtures stay resident. The renderer culls their meshes and releases the painted courtyard overlays when you leave the area.
- `content/errands.ts` defines the sender, recipient, pay, completion memory and bilingual text. `content/road.ts` generates choices for the participants. `simulation/deliveries.ts` checks ownership, participants and payout day inside the same transaction as other effects.

## Exploring the landscape

Choose **△ Summit** by the village lane near home or walk west past the market. Two paths meet at the fork and again below the 712 m summit. Assisted walking follows the shorter route from your position. From home that covers about 2.38 km on the map in 12 minutes of play. Stop or steer at any point to explore. Cliffs, water, rocks and trunks block movement. Off the trail, the arrow beside the clock points straight toward the nearest path and can point across an obstacle. Return to a path for guided walking home or toward an errand.

Toggle **Landscape view** with the mountain icon and rotate to look around. Toggle again to restore your previous angle and zoom. Try **North woods**, **South valley**, **High ridge** and **Summit** in the [playground](https://cheonri.app/?playground). Change season to winter to see the snow.

### Adding terrain and paths

- Set peaks, the river, the village clearing and bilingual survey points in `content/landscape.ts`. Coordinates are metres, with east along positive X and south along positive Z. Beyond the designed region the hills and vegetation continue procedurally.
- `terrain.ts` samples the land independently of the roads. `ground-mesh.ts` uses the same two-metre grid and triangle diagonal as walking, pets and camera height. The surface has one ground height per coordinate. The bridge adds a local deck. Overhangs or stacked floors would need additional collision surfaces.
- Add a polyline to `paths` in `trails.ts`. Include identical coordinates at each intended junction. Crossing edges alone do not create a junction. The renderer paints the line, scenery leaves room for it and `paths.ts` computes routes to positions along any connected edge. Distances measure horizontal map length. Check the route with the walker in `tests/mountain.test.ts` to catch water, buildings or steep grades. Guidance does not plan free-form detours.
- `landscape.ts` generates features by cell for both collisions and rendering. `wilderness.ts` uses `world-stream.ts` to keep a five-by-five window of 32 m tiles. Eviction releases geometry and textures. Trees use one instanced silhouette per species across all distances. The outer quarter of the guaranteed detail radius uses a screen-space fade before tile eviction. `horizon.ts` reuses six grids out to 4.1 km when the camera can see beyond the detailed terrain. Each grid snaps to world coordinates. In the outer band, vertices blend toward the next grid’s triangle heights and colours before the inner window shifts.

## Extending the courtyard

Add a house in `layout.ts` using `house(style, x, z, turns)`. Each turn is 90 degrees. The style determines the footprint, wall height and number of bays. The courtyard reuses the geometry built in `hanok.ts` for each style. The same layout drives collision, paving, flues and camera cutaways.

The visible page targets 60 FPS while the player, camera or a visible resident moves and 20 FPS during quiet scenes. Distant walkers outside the view keep following their schedules at the quiet rate. Use `fixedRate` in `clock.ts` for independent tasks such as the 10 Hz smoke animation. Hidden tabs pause and resume without simulating the time away.

## Development

With Node 24, run `npm ci` and `npm run dev`. Run `npm test` for movement checks and `npm run build` to type-check and regenerate `docs/`. GitHub Pages serves that folder from `main`. Vite copies the domain from `public/CNAME` during every build.

The [Lotus Court prototype](https://github.com/hoffa/cheonri.app/tree/f54ae6ef9000f72ebfec82bd674fd3975f121211) remains in Git history.

## Pull request checks

Require **Cheonri CI** from GitHub Actions on `main`. The workflow checks pull requests, merge groups and pushes to main. It uses read-only repository permissions and cancels superseded runs on the same PR.

Use Node 24. To reproduce the checks locally, run these commands from a clean checkout.

```sh
npm ci
npx playwright install --with-deps --only-shell chromium
npm run check
git status --short -- docs
```

Use `CHROMIUM_PATH=/usr/bin/chromium npm run check` to test with a system Chromium instead. Commit the generated output under `docs/` whenever a build changes it. CI rebuilds from the lockfile and rejects missing, modified or extra Pages files.

- Prettier checks formatting. ESLint uses strict type-aware rules, and Stylelint checks CSS. Warnings fail the build.
- TypeScript checks all handwritten TypeScript and JavaScript, including tests, configuration, and the offline audio renderer. A second pass checks the browser entry point without Node globals. Keep direct browser storage, rendering and Node imports outside `simulation/` and `content/`. Node tests cover movement, timing, collision and geometry budgets.
- Playwright runs the production build in Chromium with desktop and emulated touch input. It checks the rendered WebGL pixels, movement and camera response, console errors and HTTP errors. Failure traces and screenshots are retained for seven days. Inspect a downloaded trace with `npx playwright show-trace path/to/trace.zip`.

Run `npm run fix` to apply ESLint fixes before Prettier. It adds blank lines between functions and methods, after multiline blocks and before returns that follow other statements. Consecutive guards can stay together. CI checks the same rules. Use `catalogKeys` only with game-owned definitions whose keys are known. Validate external input against those definitions. Use braces for every branch and loop, one declaration per statement and simple conditionals without nested ternaries.

### Visual and performance review

On pull requests, the Actions summary compares the built game with the base commit’s published files in `docs/`. Download **courtyard-review** within 14 days for desktop and phone screenshots, red pixel differences and the report. Locally, run `git fetch origin main`, `npm run build` and `npm run review -- origin/main`. Results go to `test-results/review/`. Substitute a commit ID to explore another baseline. Compare the forest sequences in order to check how the North woods trees look while crossing the former detail boundary in each direction.

The report measures compressed JavaScript size, opening draw calls and triangles, then median and 95th percentile intervals over 40 frames of scripted walking after warmup. Chromium uses software WebGL. Frame pacing and runner load affect these numbers. Repeat surprising results and verify on real hardware.

CI requires the comparison to run. Differences are informational. Each merge becomes the reference for subsequent comparisons. Review the explicit limits in `tests/render-budgets.ts` when the design changes and explain any revisions in the PR.

## Historical notes

Approach the raised jars beside the home courtyard. A short historical note appears while you walk and disappears when you leave. In the story playground choose **Jangdokdae** to go straight there. The first note is a draft awaiting historical review.

## Wardrobe

Open **Wardrobe** to try on a hanbok, mix pieces, change hair, skin tone or hair pin, and rotate the preview. **Save look** applies your choices to the courtyard and remembers them in this browser. Cancel or Escape discards the draft. If storage is unavailable the look lasts until reload.

**Face** zooms the portrait for choosing eyes, brows, cheek rouge and lip color. Choose Bare for each cosmetic to remove it. Yeonji-inspired cheek dots are a decorative option.

Choose a jacket (Jeogori) and either a skirt (Chima) or pants (Baji). Each colour and pattern is a complete piece. Haircuts and hair colours are independent. Item buttons retain localized names for assistive technology and hover hints. Run `npm run icons` to regenerate the thumbnails after changing stock or models.

**Items** includes a black gat, woven satgat and two winter caps, jobawi and ayam. Both caps cover hair ornaments. Choosing a binyeo or daenggi removes headwear and turns the preview to show the back. A hat covers the bun while preserving your hairstyle. Pick one waist accessory independently of the outfit. Choose a complete jade, plum blossom, butterfly or gourd norigae. The miniature and worn ornament use the same layered design in `norigae.ts`. Each pouch and sheath finish has its own card. The norigae, bokjumeoni and sheathed jangdo are cosmetic and available to every character. These designs take inspiration from Joseon dress and simplify the construction and social conventions.

**Pets** lets you preview and save a cream or black Sapsali or a ginger tabby. The selected companion follows a short trail of player positions. The pond south of the starting point uses the same layout bounds for the water texture and collisions. Both stay in the courtyard during wardrobe changes.

Add pines and flowering plums to `trees` in `layout.ts`. Placement drives trunk collision, shadows and the batched meshes in `trees.ts`. Houses and trees share the static geometry builder in `model.ts`. The puppy is a stylized take on the shaggy Korean Sapsali (삽살개).

## Languages

The courtyard language picker changes menus, control hints, item descriptions and accessible names in place. A saved `cheonri.language` preference takes priority over browser languages, with English as fallback. Wardrobe saves use language-independent IDs.

Use named references for player-facing text. Put a scene’s dialogue, place names or historical notes in a feature file under `locales/story/` and refer to its entries from the content definitions, for example `villageText.morning`. Each key holds the translations of one line side by side. Keep keys stable when editing the wording. TypeScript checks missing translations and catches unknown keys.

Shared UI labels live in `locales/en.ts` and `locales/ko.ts`. Use `data-text` or `data-label` for static elements and `language.bind` for controls built in code. Put sentences with variable amounts, names or language-specific word order in `locales/format.ts`. Use `formats[lang]` for active UI and `localized` to build a dialogue choice before the player picks a language. Reuse the cached Intl formatters.

To add a language, register its translated UI dictionary in `locales/index.ts`, add the corresponding format functions and `localized` entry, and supply the story translations flagged by TypeScript. Check plural forms, word order and narrow screens. The developer playground keeps English test shortcuts.

## Courtyard previews

Use the demo season picker to switch scenery without resetting the walk. Spring returns on reload. A future calendar can call `scene.setSeason` directly. The field and courtyard textures and shared tree geometry change only when the season changes. The pond blooms in summer and freezes in winter. Its walking boundary stays the same.

Place a jangdokdae (장독대), pyeongsang (평상) or tiled wall in `layout.ts`. Each placement supplies a collision footprint and a ground shadow. The builders in `furnishings.ts` combine nearby placements into static meshes. Walk west along the lantern road to the market and east to the pavilion. The buildings and props are scenery for now. Seasonal petals, leaves, butterflies and snow share one instanced draw at the 10 Hz ambient rate.

## Music

Tap the music note to start **The Persimmon Thief**, an original tune in 6/8. A plucked melody and breathy flute trade short phrases over quiet drum taps. The synthesized sounds take inspiration from gayageum, danso and janggu. Playback pauses in hidden tabs and the audio downloads only after you enable it. To edit the melody or timbre, change `music/render.mjs` and run `node music/render.mjs` with FFmpeg installed. The committed MP3 keeps synthesis out of the browser and FFmpeg out of routine builds.

## Camera and rendering

`orbit.ts` eases the requested angle and scale into one walking camera. The mountain button frames a landmark and saves the previous orbit. Dialogue and meals temporarily reframe the shot. The camera samples intervening terrain to clear ridges. The horizon renders only when the view can extend beyond nearby tiles. Village detail disappears beyond the streaming area while residents keep their schedules.

`pixels.ts` sets 24 render pixels per metre at the focus plane at 1×. Camera distance is independent of screen size. The field of view adjusts to the available pixel grid. A wider screen or a higher device pixel ratio never increases the world buffer beyond about 190,000 pixels. The wardrobe matches the on-screen pixel size of the world buffer. Its square resolution follows the displayed panel size, including on rotation. Faces and pets use closer camera framing. All views use nearest-neighbour scaling. Perspective and terrain clearance can change the exact number of pixels on a feature.

When a tree or building blocks the camera, it fades over 200 ms and returns over 320 ms. Each obstructing object can reverse its fade independently. Fully opaque trees return to the shared species batch.

## Village life

Start at home at 08:00. Tap **Talk · Mother** nearby or press **E**. Ask about your childhood bowl or Hanyang. The demo starts with one embroidered pouch. Give it away and look for it on Mother's skirt. She remembers the gift the next day. A day lasts six minutes of active play. The clock pauses during conversations and wardrobe edits and while the page is hidden.

Open [the story playground](https://cheonri.app/?playground) or append `?playground` to a local game URL. Expand **Story playground** to jump to a scheduled visit, advance to the next morning or reset story progress. The playground prefixes the story and wardrobe save keys with `playground.`. Language preference is shared.

### Adding a resident

1. Define a resident in `content/` with a stable ID, appearance, name, topics and a schedule. Give each stop a place, facing angle in radians, greeting and starting hour. Start at midnight and list visits in ascending order. Write the English and Korean lines together. See `content/village.ts` for a working example.
2. Keep the ID literal with `as const` and add the definition to `residents` in `content/village.ts`. That list supplies the allowed speaker, dialogue and destination IDs. Compile-only checks in `tests/content.types.ts` guard against accidental widening. For a gift, add its unique item to `village.keepsakes` and define the response, wearable changes and memories on the resident. One ID represents one physical item.
3. Test a simulated day with `node --test tests/content.test.ts tests/life.test.ts`. Movement follows direct paths using the player's collision rules. Check every leg for obstacles before placing a stop. Characters resume at their scheduled stop on reload.
4. Use the playground to check poses, translated lines, choices and the following morning. The simulation in `simulation/life.ts` runs without WebGL or browser storage. `simulation/story.ts` validates the clock and gift history saved under `cheonri.day`. Ownership, affection and worn gifts are derived from that history.

### Father's kiln

Practice near home between the door and pond. Approach the wheel, embroidered table or target and press **E** or tap the prompt. Alternatively open **Story playground** at `/?playground` and pick a **Practice** shortcut. Practice pauses village time and awards no items. Tap a finished round to replay or use Back or Escape to leave.

- **Archery** — Hold below the target to bend the bow. Releasing early gives the arrow more drop. Slide to compensate for the wind and sway. Release three arrows for up to 30 points.
- **Plum embroidery** — Start at the gold dot on the tilted hoop. Trace clockwise, lifting and resuming from the last stitch as needed. Closer stitches score higher.
- **Pottery** — Push in or pull out anywhere along the turning wall. Drag the rim up or down to change height. Start over freely or fire the piece for a score based on smoothness and wall thickness. To make a bowl you can keep, visit Father.

`workshop/stage.ts` routes input and paints into the existing WebGL view. Each activity owns its rules in `simulation/` and supplies a static backdrop, gesture handlers and a 3D render pass in `workshop/`. Release 3D scene resources on exit and replay. Keep all readable text and controls in `workshop/hud.ts` at native display resolution. The shorter viewport dimension spans 300 drawing units. The stage caches scenery, runs at up to 60 Hz while dragging and 30 Hz otherwise and repaints still work on input. The village simulation and camera stay paused throughout.

Ask Mother about Father and follow the arrow east, or visit the kiln directly between 06:00 and 19:00. Sculpt freely with a finger or mouse. Ease back before releasing if the wall gets too thin or the neck starts to close. Father steadies the childhood attempt. You can retry for free. Leaving midway discards the attempt. Firing is immediate in this prototype.

### Writing a conversation

Define stops in `content/places.ts` and reusable goods, activities and memory names in `content/catalog.ts`. Add a dialogue under the resident ID in `content/dialogue.ts`. The first matching greeting wins. Each choice has a command unique within the visible menu, a translated label and an optional `when` condition. Spread `...stock("market")` where the goods should appear. Use `when` to hide an unavailable choice or `requires` to keep it visible and disabled. A sale requires the resident to have reached the scheduled stop.

Use `reply` for a single answer or `next` to link another menu, optionally changing the speaker. Each selection checks its conditions again and applies its effects together. Failed payments or transfers discard the entire change. A memory stores the last day it happened. Test it with `{ memory: "gift", when: "today" }` or omit `when` to check whether it ever happened. Choices persist through their effects. Reloading ends a conversation. Keep mechanics like pottery in their own modules.

### A day in the village

Use **Feed pet** once a day. Visit Father at the wheel and take a finished bowl west to Bori at the striped produce stall. She trades from 07:00 until 20:00. The bowl price depends on its quality. Buy yakgwa for Mother or barley tea to share at supper. Help Bori pack up to skip ahead to dusk, then follow the lanterns east. You can also keep the bowl, spend two coins on glaze at the kiln or give one bowl to Mother to display permanently.

Find Dalsu in the straw hat at the pond from 06:00 until 18:00, or jump to **Dalsu 6h** in the playground. Help free a carp once and choose to keep it or let it go. You can also buy five kinds of fish. Carry one of each kind and give Mother one fish a day before the meal. The fish unlocks supper and changes her opening line. See `content/fisherman.ts` for the branching story and `content/fish.ts` for the stock.

Talk to Mother to gather at the family table. Supper becomes available after crafting, giving Mother fish or yakgwa, or from 17:00 even without shopping. Give her the sweet before sitting down to share it. Tea is served automatically when available. Starting supper advances time to at least 19:15 and uses the day's meal. Leaving early ends the conversation. Father can advance the clock to the next morning.

- **Activities** contribute actions to a fresh menu using `simulation/actions.ts`. Only commands currently offered by the active speaker can run. See `content/dialogue.ts` for the kiln, market and family supper. The screen renders translated choices and never handles payments.
- **Inventory** in `simulation/inventory.ts` owns coins, one of each market good, one carried bowl and the display. `simulation/pottery.ts` stores a fired vessel as 64 radii and a height. The wheel and table share the cross-section in `clay-mesh.ts`. Daily memories belong to the story save. This pre-release build starts a fresh story and keeps wardrobe settings separate.
- **Playground** presets reset the sandbox story. Use **Market day** to start with a finished bowl at Bori's stall or **Family supper** to arrive with both purchases at dusk. Schedule jumps preserve progress. Browser tests shape clay with touch and mouse gestures.

The opening camera is rotated 15 degrees. Daylight follows the village clock and fades street lanterns in at dusk. The lamp button toggles a hand lantern independently and remembers the setting per sandbox. The light pools and glows share an instanced mesh. They do not cast shadows.

Paper windows share each house style’s geometry. Only the paper changes color, at most once per game minute during the dawn and dusk fades. Entrance light pools use the existing lantern batch. Tree shade, seasonal flowers, reeds and shallows are painted into the terrain textures at startup and when the season changes.
