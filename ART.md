# Cheonri art direction

**A living, illustrated miniature of Joseon Korea.** Imagine looking back from the mountain. The village reads as tiled roofs in a valley of blue-grey ridges. Closer to home, you recognize the crooked pine by its outline. At the gate you can make out the embroidery on a sleeve and the blush on a cheek. The same shapes and colours carry through all three distances.

Pair the layered depth of Korean landscape painting (산수화) with the tactile shapes of handmade toys and the economy of pixel RPGs. Follow [the game's historical direction](DESIGN.md). Use period references for particular garments, objects and buildings. The palette below is an artistic interpretation inspired by 오방색.

- Warm earth for timber, pottery and soil. Muted jade for foliage and painted wood. Soft indigo for cloth, water and distant hills. Faded cinnabar for flowers and architectural accents. Warm ivory for hanji and clouds.
- Reserve the strongest colours and contrast for people, hanbok, accessories, seasonal highlights and special places. Check that the walker still stands out at phone size.
- Use geometry for shapes that change the outline or cast a meaningful shadow. Paint surface colour, fine lines and small motifs. Keep the shared pixel grid across the world and wardrobe.

## Work through one visible problem at a time

**Next up — follow one pine in North woods.** Capture a low-angle walk toward it, back away and turn around. Repeat at wide zoom. Start with the existing 32 m change in tree detail in `trees.ts`. Compare the trunk lean, crown outline and colour before and after the switch. Try deriving both shapes from the same branch layout first. This is a small first PR with an observable result.

Work down the checklist in order. Each box can take more than one PR. When a change lands, record the PR, the improvement observed and any remaining issue here. Move the next step forward. The techniques are candidates to test. Keep the simplest one that looks good in motion.

### 1. A continuous landscape

- [ ] **Trees.** Preserve the trunk, crown and seasonal colour across levels of detail. Check pine and plum from several angles. If a jump remains, try a short, stable dithered transition and check for shimmer. Keep it local to the transition. Consider illustrated distant silhouettes if they hold up during rotation. Check the separate outer visibility cutoff too.
- [ ] **Mountain descent.** Walk downhill from Sky ridge toward the valley and reverse across tile boundaries. Identify whether changes come from the moving distant mesh, detailed tile creation or newly visible props. Keep shared terrain edges aligned. Try gradually blending distant vertex heights into the detailed surface. Keep the playable ground aligned with collision. If timing is the cause, test bounded prefetch in the direction of travel.
- [ ] **Distance and atmosphere.** Layer increasingly pale blue-grey ridges and light valley mist. Preserve the route and recognizable peaks in winter, at sunrise and at dusk. Check trees and terrain together from the summit.

### 2. Painted faces

- [ ] Start with cheek colour. Paint it onto the head surface and turn the face in profile. Blush should follow the skin without protruding, floating or flickering. Keep the slightly oversized head and expressive eyes.
- [ ] Extend to lips, brows, eyes, lashes and hair accents where helpful. Explore optional freckles and beauty marks. Try a small cached texture generated when appearance changes. Check skin tones, character options, NPCs, wardrobe rotation and saved looks in daylight and lantern light.

### 3. Companions

- [ ] Shape one Sapsali with a continuous torso, distinct muzzle, tapered legs, broken fur outline and curled tail. Try shaped cross-sections and curves. Check paws, joints and shadow contact while standing, turning and following on slopes.
- [ ] Apply the useful construction techniques to both dog coats and the tabby. Give the cat its own posture, proportions and gait. Compare profile, rear and overhead views in the world and pet preview.

### 4. Hanbok and the human silhouette

- [ ] Refine shoulder, sleeve, skirt and trouser contours. Give fabric weight, small hands and feet, and restrained movement. Check clipping during walking, sitting and turns with different garments and accessories.
- [ ] Paint seams, motifs and embroidery onto cloth. Preserve curated colour combinations and recognizable ornament shapes. Check a humble outfit and an ornate one at normal play size and in the editor.

### 5. Materials and light

- [ ] Unify wood, stone, plaster, paper, cloth, skin, fur and water. Try painted shade under eaves, tile markings, subtle surface variation and simple grass and flower silhouettes. Review one courtyard before extending the treatment.
- [ ] Pair warm sunlight with cool shadows, soft contact shading and restrained water highlights. Use petals, mist, leaves and snow sparingly. Prefer inexpensive shading to heavy bloom, real-time shadows or full-screen effects.

## How to review each change

- Reuse playground stops. Match camera, time, season and movement for before and after comparisons. Capture a short sequence crossing the problem area in both directions. A still image can miss a pop. Add repeatable visual regression scenarios as each case becomes useful.
- Inspect close, walking and wide views on desktop and touch layouts. Include a low orbit and an overhead view. Check the change alongside previously finished work.
- Compare draw calls, triangles, frame timing and resource counts after repeated travel or customization. Keep streaming bounded. Review budgets with evidence and distinguish browser emulation from physical phone testing.
- Build reusable tools for detail transitions, atmosphere, surface decoration, organic meshes and materials as the examples establish their needs. Keep art changes independent of movement, collision and saves. Keep pure refactors separate.
