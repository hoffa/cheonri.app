# Cheonri art direction

**A living, illustrated miniature of Joseon Korea.** Imagine looking back from the mountain. The village reads as tiled roofs in a valley of blue-grey ridges. Closer to home, you recognize the crooked pine by its outline. At the gate you can make out the embroidery on a sleeve and the blush on a cheek. The same shapes and colours carry through all three distances.

Pair the layered depth of Korean landscape painting (산수화) with the tactile shapes of handmade toys and the economy of pixel RPGs. Follow [the game's historical direction](DESIGN.md). Use period references for particular garments, objects and buildings. The palette below is an artistic interpretation inspired by 오방색.

- Warm earth for timber, pottery and soil. Muted jade for foliage and painted wood. Soft indigo for cloth, water and distant hills. Faded cinnabar for flowers and architectural accents. Warm ivory for hanji and clouds.
- Reserve the strongest colours and contrast for people, hanbok, accessories, seasonal highlights and special places. Check that the walker still stands out at phone size.
- Use geometry for shapes that change the outline or cast a meaningful shadow. Paint surface colour, fine lines and small motifs. Keep the shared pixel grid across the world and wardrobe.

## Work through one visible problem at a time

**Next review — motion on real devices.** The first five passes are in place. Keep checking the transitions and silhouettes in new scenes. Prioritize visible discontinuities over adding detail.

Work down the checklist in order. Each box can take more than one PR. When a change lands, record the PR, the improvement observed and any remaining issue here. Move the next step forward. The techniques are candidates to test. Keep the simplest one that looks good in motion.

### 1. A continuous landscape

- [x] **Trees.** [PR #25](https://github.com/hoffa/cheonri.app/pull/25) removed the 32 m model change. Pines and plums retain the same branching silhouette. The shared fade uses a fixed pixel pattern in the last quarter of the detailed range. Check the North woods walking sequence in the review artifact. The distant treeline still ends within the loaded area. Revisit how it blends into the hills during the atmosphere pass.
- [x] **Mountain descent.** [PR #26](https://github.com/hoffa/cheonri.app/pull/26) anchored each terrain level to a world grid and blends heights and colours into the next coarser triangle. The same fix covers lowlands. Tiny raster differences remain at boundaries. Check rock fades and the transition out of forest cover in future scenery passes.
- [x] **World model continuity.** [PR #26](https://github.com/hoffa/cheonri.app/pull/26) applies distance handling when a model joins a scenery group, including later additions to nested groups. Put ordinary world models there, using standard Three.js materials. Opaque surfaces use pixel coverage, transparent materials fade in alpha. Instances retain a single coverage per root. The ground and sky stay separate. Test custom shaders and alternate models explicitly before adding them.
- [x] **Distance and atmosphere.** The same pass cools and softens distant ridges, with mist meeting the sky and following the time of day. Distant details remain approximate. Valley mist follows the zoom distance and opens up with elevation. Check the river from Pine bridge at low pitch and compare the skyline on Sky ridge.

- [x] **Open buildings.** The jeongja separates the overhead mesh from its permanent deck and rails. Check the Jeongja playground stop, rotate the camera and walk out through the front steps. The tea setting stays at the back.

### 2. Painted faces

- [x] [PR #27](https://github.com/hoffa/cheonri.app/pull/27) paints blush, yeonji, freckles, a beauty mark, lips, eyes and brows on the head, in the same texture as the cloth. Check front, side and three-quarter views in the rotating editor. Keep pigment clear of the rear seam. The smallest marks can disappear at walking distance.

### 3. Companions

- [x] Both Sapsali coats have tapered paws, a projecting muzzle, ear and cheek tufts and a raised tail folding over the back. The ginger tabby has a narrower stance, pointed ears, longer stride and an upright tail. All three use the same painted surface tool as people and an elliptical cross-section mesh builder.
- [x] The smaller long-haired Chihuahua has a cream bib, tan socks, feathered ears and a layered plume. It shares the walking rig and painted face surface.
- [x] Previewed each companion from all sides. The rig follows the local slope and keeps the shadow below the feet. Individual feet still approximate contact on abrupt steps.

### 4. Hanbok and the human silhouette

- [x] Reused the cross-section builder for the jacket, gathered baji and slippers. Shaped sleeve openings and pleated the chima. Compared plain hemp with decorated outfits at several angles.
- [x] Wove a diamond border into patterned skirts and a thread at the edges of patterned jackets and trousers. Existing motifs remain selectable. Garments are rigid during movement. Check the tie, pendant, collar and hem whenever changing their outlines.

### 5. Materials and light

- [x] Baked cooler shade into existing vertices under eaves and softened the painted ground shadows. Added a few variations to giwa tiles. Retained the separate daylight and lamplight colouring of hanji.
- [x] Compared the courtyard under warmer sun and cooler fill light. Banded masks give contact shadows and lantern pools a common edge style. The walker, pet and held light use the terrain triangles and raised tread tops. Fixed village pools remain batched. No shadow pass. Check dusk, winter and repeated wardrobe changes as this develops.

## How to review each change

- Reuse playground stops. Match camera, time, season and movement for before and after comparisons. Capture a short sequence crossing the problem area in both directions. A still image can miss a pop. Add repeatable visual regression scenarios as each case becomes useful.
- Inspect close, walking and wide views on desktop and touch layouts. Include a low orbit and an overhead view. Check the change alongside previously finished work.
- Compare draw calls, triangles, frame timing and resource counts after repeated travel or customization. Keep streaming bounded. Review budgets with evidence and distinguish browser emulation from physical phone testing.
- Build reusable tools for detail transitions, atmosphere, surface decoration, organic meshes and materials as the examples establish their needs. Keep art changes independent of movement, collision and saves. Keep pure refactors separate.

### Opening

- [x] Reuse the wardrobe landscape and seal on the title screen. Let the player advance the black story cards at their own pace. Check the child and adult in the same courtyard, and the little bowl beside the adult display space. Use `?playground&opening` for a separate rehearsal.

### Everyday hanbok

- [x] Five jeogori and five chima share a subdued palette and cloth surface. Check work hems, summer ramie and winter quilting together and with patterned pieces. Each finish has its own item card.
- [ ] Verify the cuts, shades, quilting and availability of finer cloth for particular households against period garments and genre paintings before treating these as historical examples. The wardrobe uses artistic interpretations of late Joseon clothing.

### Layers and hair

- [x] Preview a sleeveless baeja over patterned sleeves, a long durumagi over chima and baji, a padded winter robe with a neck wrap and all five shoe palettes. Check the back of the low bun and braid with their ornaments. Headcloth, hats and caps cover hair details.
- [ ] Research regional and period use of wraps, headcloths, shoe trims and outer garments before assigning them to specific NPCs. Hair colors and receding hairlines are player customization choices.

- [x] [PR #34](https://github.com/hoffa/cheonri.app/pull/34) uses one continuous head surface for shaved, cropped and balding styles. Drag the preview through a full turn to inspect the temples. Check the side sweep and low tie from both sides, then compare the item cards to the model. The small icons use a fixed pose and neutral lighting.
- [x] [PR #35](https://github.com/hoffa/cheonri.app/pull/35) shows each haircut once in black. The live preview carries the selected shade across cuts, including a switch through Shaved. Check that a colour change keeps the viewing angle and style.
- [x] The wardrobe uses a neutral radial wash, spaced item cards. Check the hair swatches and preview hint on a narrow phone and in landscape. The title screen retains its own landscape.
- [x] The wardrobe now has visible groups of controls with wrapping section buttons, localized category names and icon-only items. Walk past the home jar terrace in either language. The historical note is an editorial draft pending a source check.
- [x] The wardrobe now sizes its square buffer to match the on-screen pixel size of the village during resizing and rotation. Icons are offline images centred by their visible silhouette.
- [x] A 16 px outline of a thread-bound book marks historical notes. Use the heading colour and a uniform stroke. Check the jar terrace in English and Korean.

- [x] **Workshop close-ups.** Shared pixel grid for pottery, archery and plum embroidery. Check practice stations on the walk toward the pond. Test fine finger placement on physical phones.
- [x] **Workshop type.** Keep lettering and controls at display resolution over pixel art. Check the longest hints in both languages, portrait and landscape.
- [x] **3D wheel.** Spin a hollow clay mesh under warm side light. Compare the rim, waist and foot after firing and gifting. Check touch reach on physical phones.
- [x] **Range and embroidery.** Use a first-person bow, visible arrow flight and a tilted hoop with raised stitches. Check the nocked arrow at full draw and the needle alignment on both sides of the flower.

### Street architecture

- [x] **Village and market kit.** The 256 × 256 street atlas carries the roof ribs, straw ropes, stone courses, lattice and doors. Keep eave curves, overhangs, posts and counters in relief. Check Cottage yard, West market, Cloth shop and Courtyard gate in the story playground. The drying rack, grain bundles, fencing, notices and closed gate are scenery. These are stylized interpretations pending a period reference pass.
- [ ] Check distant roof and lattice motion on a physical phone. The shared texture uses mipmaps to reduce shimmer when zoomed out.

### Late Joseon reference pass

- [x] See [the historical sourcebook](HISTORY.md) for the household, occupation and occasion behind each change. Compare the thatched family home, smaller cottage windows, rice mortar and jar terrace. Inspect the wooden binyeo and contrasting cuffs from behind and in front. Check that saekdong stays on the sleeves.

- [x] **Wooden floors.** The jeongja deck and house verandas share a small 우물마루-inspired texture with short boards, long joists and quiet grain. Inspect the Jeongja stop at both zoom limits. Keep seams in the shared street atlas and the deck at walking height.

- [x] **Kiln.** Four poses share a strip of the street atlas. At Father 6h, watch the embers stay anchored as the flame moves. Only the front panel UVs change.

- [x] **Canopy grain.** One shared 32 × 32 texture breaks up leaf facets. Compare pines and plums through the seasons and check fading crowns and distant motion on Pine bridge.

- [x] **Worn lanes.** Check the fork at Cottage yard in spring and winter. Bands of packed earth and scattered grit are baked into each yard tile. Keep the center legible and the lane continuous across tile seams.

- [x] **Mountain temple (산사).** Visit Mountain temple just beyond Pine pass. Check the three-storey granite pagoda, bell, lotus lanterns and lamp-lit lattice at dusk. This is a fictional courtyard inspired by mountain temples, with an exterior hall.

- [x] **Walking camera.** Check long one-finger movement and assisted walking at Mountain temple. Compare reduced motion, manual rotation, reversing, and release. The auto-turn must never steer the player.

- [x] **Temple stonework.** The pagoda and lamp stones sample a granite swatch in the existing street atlas. Inspect top and side faces close up, then zoom out to check the paving reads as worn stone.
