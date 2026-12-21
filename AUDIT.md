# V1.4 — Maritime and backup audit

## Verified in local simulation and rendering tests
- Fresh map: 65,536 tiles, 13,470 water tiles total; starter footprints dry. A legal dock exists at Hall 2. All six naval targets have a continuous deep-water route from the starter river.
- Waterfront placement rejects inland construction; ordinary buildings cannot occupy water. Bridge tiles are walkable; existing bridge axes extend consistently.
- Ship construction requires available materials, suitable water, road adjacency, an open reserved berth, the required Hall and appropriate port. Double-booking, dispatch before completion, under-crewing and oversized crews are rejected.
- Ship voyage saves include a valid route. Departure reserves the crew and vessel; halfway progress changes the ship's map position; completion returns the crew and vessel and creates a journal entry. Active ships prevent home-port demolition.
- An overnight simulation after draining stores stayed within passive production storage limits. Existing hard-economy gates and land raid limits remain.
- All twelve new sprite types rendered via native canvas, and an actual riverbank scene was rendered at immersive quality. Cached sprites/chunks remain bounded. Balanced close zoom permits high-resolution sprites in more scenes.
- UI functions rendered the maritime building catalog, berth/commission controls, crew limit/route and active expedition card; the Ledger first card exposes backup actions. Mock-browser export produced an actual valid JSON Blob and invoked an appended download anchor; snapshot restoration was verified.
- An authentic V1.3 fresh save validated and migrated without changing its original terrain or building count. New JSON schema validates route shape, ship IDs and references.
- All JavaScript passed Node syntax validation.

## Limitations
A real browser binary was unavailable in this execution environment. The UI and download tests used a browser API mock and the visual tests used native canvas. Native iPhone download/share behavior, real-device frame rate and GitHub Pages deployment should be verified by the player. The preview is an in-engine render, not an external concept image. Naval combat is abstracted into timed RPG outcome simulation. Ship departures require an adjacent path; a continuous road all the way to the Hall is not a hard requirement. Existing legacy realms retain old geography; reset explicitly for the full naval campaign.

---

# V1.3 — Refinement audit
## Goal
Transform the previous rapidly accumulating idle village into a longer-term management and RPG game. Preserve established players and the original static, offline-friendly, lightweight implementation.

## Main corrections
- Map area reduced by 93.75% for new games. Migration retains all existing structures; uses larger centered regions only when necessary. Procedural legacy terrain coordinates are translated consistently.
- Approx. 90–95% reduction in major base workplace production rates, with proportionally reduced food upkeep. Laborers and XP progression were also slowed. Cap production to available storage, reduce upgrade multipliers, and prevent blocked manufacturing from wasting materials. Storage construction/expansion has strategic value. Old overstock and one-time raid/achievement rewards are protected rather than forcibly deleted.
- Real-time Hall construction; prerequisite industries and victories create longer progression. Raid costs account for food rations over the journey and parties temporarily stop working.
- Standard raids run 2–12 hours, with longer higher difficulties; 10/20/30 maximum party size unlocks progressively. Group selection and destination markers. Distant ruin art and atlas markers.
- Exact workplace selection and terrain-specific field tasks (timber, stone, forage/hunt, herbs, riverbank fishing, patrol). Actual field-order travel before output, road-aware obstacle routing, return routes, persistent order data, and resumption after raids. Visible character commute paths and task poses, with separation among characters at entrances.
- Improved procedural vegetation, rock and water shading, grass textures, building grounds, three distinct storage buildings and 12 raid-site illustrations. Added true double-resolution close-up sprites in Immersive or light close-up Balanced scenes, with an automatic fallback for dense views. Retained the V1.2.1 map resizing fix.

## Test observations
Actual engine code and a native canvas test harness; no extra resources were granted during the legitimate early progression simulation.

- Fresh camp production before bonuses from research: approximately 1.68 wood/min, 0.25 stone/min, 1.05 net food/min (initial workers plus ordinary laborers).
- After 12 simulated hours without intervention: 302 wood, 302 stone, 342 food, and 120 silver; no advanced production without specialist industry. The initial balances were 260 wood, 150 stone, 240 food, 120 silver.
- Legacy stocks of 200,000 were preserved; passive wood/stone gains stopped and residents consumed food. Optional trimming set excess to limits.
- An automated settlement playthrough performed ordinary building, trade, recruitment, research, staffing, raid and Hall construction actions at ten-minute decision intervals. It reached Hall 5 after 4h20m and Hall 10 after 19h20m simulated elapsed time after final adjustments. Earlier V1.2 automated test reached Hall 10 in 84 minutes. These playthroughs are pacing observations, not guaranteed times or difficulty metrics.
- All eleven charter prerequisites can be fulfilled with unlocked, prior-level buildings and raids. Synthetic tests verified the gates separately; endgame was not played all the way from level 1.
- Verified capacity expansion, full-storage trade rejection, construction project payment and exact timer completion, the three party-size caps, hours-long raid timers, field-order path validation, arrival, recall, resume after a raid, and exact workplace assignment.
- Migrated actual V1.2.1 save data including an active raid, high stocks, and separated outposts; verified equivalent central structure positions, preserved wide map if necessary, and accepted the new state.
- Rendered all 37 building types over four seasons and upgrade tiers, all 26 professions with animated pose variants, and core UI panels in a native canvas harness. Verified the map buffer changed dimensions through a landscape-to-portrait layout change. Tested double-resolution geometry, cache memory bounds, and fallback to base resolution in Performance mode. JavaScript syntax checks passed.

## Limitations
The graphics remain original procedural pixel art, not 3D or a photorealistic art package. Live, interactive raid combat is not implemented; the user controls party composition, not individual strikes. Normal assigned-workplace commutes are visual; specifically ordered field trips have actual travel time and path validation. Offline processing remains capped at 24 hours. New world's effective building capacity is bounded by the number of available tiles: 65,536 at most, fewer in practice because larger structures occupy multiple tiles and water/raid sites remain unavailable. Large saves may need to keep a larger world. Existing over-leveled characters and past wealth are not reset. Real-world iPhone touch responsiveness, rendering speed, and weeks-long balance require player testing.
