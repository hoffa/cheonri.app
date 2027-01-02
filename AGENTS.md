# Working on Cheonri

Read [DESIGN.md](DESIGN.md) for the current direction. The playable Lotus Court prototype is on hold while we explore the next game.
For visual work, read [ART.md](ART.md) and update its progress checklist as changes land.
Keep changes small and independently playable. Build only the interaction requested for the current iteration. Future ideas in DESIGN.md can wait.

Until the user declares v1, prefer clean changes to the current model. Pre-release saves may be reset. Skip migrations, aliases and old-format fallbacks. Keep validation for the current format.

## Every gameplay or technical change

1. Trace the behavior from player input through game rules, saved state and presentation. Identify which system owns it and how to reproduce it in isolation.
2. Ask whether the change would duplicate a rule, add a special case, couple unrelated systems, or make the next variation harder to test. Also look for simpler designs that improve performance or scalability.
3. When there is a concrete improvement, do the relevant refactoring as part of the change. Cover existing behavior with a focused test first where practical. Keep restructuring easy to review separately from changes in player experience. Remove the obsolete path. Keep the scope tied to the problem at hand.
4. Test the changed behavior in isolation and in the game. Check persistence across reloads for saved objects. Exercise touch and desktop controls for interactive changes. Report what changed, what was tested and any remaining limitations.

## Keep iteration fast

- Keep game rules testable without WebGL. Each activity owns its mechanics. Inventory, payments and family reactions belong to the systems that use its result.
- Keep player-facing prose in the typed locale catalogs. Follow the Languages section in README.md for story keys and formatting.
- Use shared definitions for content variations. Introduce abstractions when a real use case makes the benefit clear.
- Run `npm run icons` after changing wardrobe stock, models, materials or icon framing. Inspect and commit `wardrobe-icons.png` with the build. Its order follows the catalog.
- As features are built, give the developer playground direct access to their actual implementations with resettable example states. Keep test saves separate from player saves.
- Use the repository's test and build scripts for code changes. GitHub Pages serves the production build from docs/.

## Review baselines as the game evolves

- Run `npm run fix` for automatic lint and formatting fixes, then `npm run check`. For changes affecting visuals or performance, fetch the base branch and run `npm run review -- origin/main` after building.
- Inspect the before and after screenshots and compare render costs. Investigate unexpected changes and repeat noisy timing measurements. Check on a representative device before drawing conclusions about mobile speed.
- Treat the base commit as a reference. Preserve intentional improvements even when they change the numbers or pixels. Fix regressions. When the design warrants a new budget or scenario, update the relevant tests and `tests/render-budgets.ts` as appropriate. Document the evidence, before and after values and tradeoff in the PR. Never raise limits just to pass CI.
