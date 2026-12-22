# V3.4 validation — The Company Chronicles

## Comparison-driven design
The comparison focused on classic party RPG conventions: real-time combat with pause and queued actions, personal character builds, companion skills, authored quests with dialogue checks, and angled tactical presentation. All rules, systems, UI, characters, maps and assets here are original to Hearth & Hollow. The game retains its settlement economy, long voyages, four faction territories, and recovery system.

## Automated and visual checks
- Syntax checks for every JavaScript file, script-load order, service-worker asset list, archive integrity.
- Native Canvas renderer: all 13 original art atlases (193 crop entries) loaded.
- 624 building-render cases (52 types × 4 seasons × 3 representative upgrade levels), 232 villager-role sprite cases (29 roles × 2 directions × 4 animation frames), 72 monster cases (36 types × 2 directions), and 29 profile portraits. No empty outputs; portrait backgrounds intentionally reach their panel edges.
- Inspected actual renderer contact sheets: all building types, role sprite designs/portraits, 36 enemy designs; discovered cross-cell faction dragon/giant art contamination. Individually fitted crop boxes and runtime connected-component filtering corrected visible fragments. Re-rendered all 72 enemy cases after correction.
- 35 additional art cases: 6 ships, 8 faction settlements, 12 seasonal natural examples, and 9 equipment families. Corrected occasional detached gear specks.
- Rendered real starting village and tactical forest at 780×620; rendered all 9 tactical terrain themes at 320×300. Inspected both angled and flat tactical map and checked projected click inverse.
- Behavioral checks: valid fresh state, permanent attribute-point limits, arrival gate, queued movement, beat state, rally destinations, JSON round trip, rejected invalid orders, original V3.3-compatible fields, technique damage/focus/AP, lock opening/no repeat loot, victory and one-time chronicle reward; tactical UI, character build and chronicle HTML render without exceptions.
- Exact original save schema is preserved; RPG fields optional and validated. Rules retain the old engine's caps. Combat remains discrete rounds under the live presentation; no offline battles. Visual test fixtures were not included in the distribution.

## Limits
This is not a physical iPhone/Android browser test or a complete long-duration campaign playthrough. Native Canvas and JavaScript simulation verify real renderer output and the tested paths, but real-device touch/browser testing and longer economy balancing remain useful. Existing portrait families are shared, and art uses the existing illustrated atlases rather than a full new 3D art engine. The story layer adds original authored dialogue choices rather than a cinematic fully voiced campaign.

---

# V3.3 — The Wild Marches · integration audit

- Native Canvas/Node VM test loaded all original art sheets, generated a valid realm with 14 groups, checked dry and faction-correct pack placement, verified actual movement, rendered a roaming wolf with tap hit target and the color-coded atlas.
- Exercised actual construction action and two consecutive valid map taps; repeat remains enabled by default even after a previous manual opt-out.
- Dispatched a normal starting four-villager company, enforced travel gate, checked saved route interpolation and villager position, and won its wolf encounter using Auto round in four rounds. Separate controlled test raised party stats and incapacitated one unit; the party finished battle, returned along its recorded path, and transported the fallen member to an actual constructed infirmary. Verified valid saves during outbound travel, battle, return and treatment; recovery reservation blocks reassignment/combat and facility demolition. Validated 100% recovery, release to duty, Hall emergency-care fallback and recovery through JSON normalization/offline stepping.
- Tested active land raid outbound and return movement, failed-raid critical wound admission, a scout recalled partway along its route, and a constructed/commissioned naval test vessel with active crew position exactly matching the ship. Tested the normal dungeon pathway and withdrawal. Checked all 44 land adventure/raid destinations for reachable routes on the fresh default map after moving the previous Frostglass lake entrance to dry land. Verified actual V3.2 application produced an ongoing adventure save accepted by V3.3; that battle remained ready to resume and could be withdrawn.
- A fresh controlled 24-hour idle simulation had wood 302, stone 302, food 342, silver 120, 14 roaming groups; original passive resource controls held. This does not prove every late-game encounter is balanced.
- All generated scripts parse, referenced local files exist, and update-only overlays exactly reproduce the full ZIP. Test environment uses a simulated DOM/native Canvas; real iPhone/Safari layout, touch gestures, PWA caching, and prolonged late-game balance are not physically tested.
- Intentional design choices: no permanent villager death, no autonomous enemy invasions, no seamless 3D combat. Enemy packs hold at interception when a party is dispatched. Parties muster at Hall and simulate recorded paths; temporary inland water crossings keep campaigns accessible while travel over open ocean requires boats. Old existing land expeditions do not have historic paths; the route helper reconstructs them. Original infirmary-like art reused with a distinct green sign. No existing game artwork or proprietary interface is copied.

# V3.2 — Four Frontiers · integration audit

- Syntax checked all scripts and all relative script/service-worker paths. The two new local WebP sheets decode alongside the eleven existing sheets.
- Executed the actual game in Node VM with native Canvas and a simulated DOM. All twenty added site locations were unique, dry, reserved from construction, in the intended faction and outside construction on a fresh 256×256 map; coastal pirate sites prefer nearby water. All four map entrances rendered and had click targets. Rendered the color-coded world atlas and faction tactical room.
- Tested all twelve tactical starts and every generated floor for exclusive faction rosters, valid in-progress JSON and correct progression gates. Simulated victory to test each faction's gear prefix, clear records and independent branch progression. Tested all eight timed raids for exact duration, in-progress JSON validity, simulated success, loot and clear records. All four completion counters reached 5/5. These are controlled engine tests, not full manually played battles or a twelve-hour real-time wait.
- Verified all four board cards and atlas legend entries from the actual UI markup. The actual V3.1 game produced a valid save with an ongoing original tactical adventure. V3.2 accepted it, generated the new locations, rendered the prior adventure, and completed a retreat without leaving villagers reserved. An old-save-shaped fresh snapshot regenerated the same twenty locations.
- New art paths use the same optional fallback mechanism, cache bounds and atlas loading as V3.1. New sprites are illustrative, not individual animated skeletal models. Regions have four rectangular strategic overlays; this avoids changing existing terrain or settlements. New faction sites are dedicated encounters, not a world-invasion simulation.
- Real Chromium execution was unavailable (the installed launcher lacked its binary); native Canvas tests are not physical mobile-browser testing. Actual browser touch behavior, high-level campaign balance and long-session performance should be playtested.

# V3.1 — Elder Realms · visual integration audit

## Verification
- Compared data.js, engine.js, naval.js, adventure.js, campaign.js, frontier.js and realm.js byte-for-byte with V3.0. All seven gameplay scripts are identical. Save key/schema and 256×256 default world stay unchanged.
- Used the actual game JavaScript and a native Canvas implementation in a Node VM, with an isolated synthetic DOM and decoded WebP atlases. All 11 sheets decoded. Rendered the fresh realm, day/night, mobile-size render buffer, detailed villager portrait, a large illustrative settlement, and real generated tactical room with fog of war.
- Executed sprite generation for all 51 buildings × four seasons × five level inputs (1,020 cases), all 29 roles × four poses (116 cases), all nine item classes, all twenty monster types in both orientations, and all six ship types. This checks asset/render paths; it is not full progression or animation playtesting.
- A test-only populated town of 211 structures (159 roads) with three ships rendered correctly and selected its Hall using painted-pixel hit testing. Warm frame in the native harness was about 27 ms; cold generation was about 330 ms. This is illustrative on the test machine, not a device frame-rate promise. The test town was not included as a save.
- Native harness: fresh JSON save passed validation; started a real three-villager tactical expedition, drew the tactical map and validated its active save. Tested a simulated narrow mobile canvas and 2× device resolution; no physical device or actual browser layout was tested.
- Replaced the service worker cache version, included every locally referenced file, and syntax-checked the modified JavaScript. Old procedural sprites remain fallbacks if artwork is unavailable.
- The release contains 11 compressed static atlases; memory diagnostics distinguish decoded atlas memory from the preexisting bounded render cache. True browser decode overhead, touch behavior, PWA refresh and device-specific performance remain to be verified by live playtesting.

## Design decisions / limitations
- This release focuses on graphics, not balance changes. Character portraits are selected by profession; some roles share templates. Gear art represents item families rather than unique paintings per rarity; colored rarity borders and existing item names/statistics still distinguish them. Minor movement uses stance changes, not fully animated skeletal art.
- Connected road geometry and directional bridges stay procedural; cold chunk creation and some seasonal variants can still look more stylized. Asset footprints are scaled to existing gameplay sizes so large structures do not change tile occupation.
- Art screenshot previews are captured from the actual map renderer in the native harness, with UI omitted. The advanced kingdom is a synthetic demonstration, not an earned playthrough or a starting save. Players still begin with the same five villagers and small camp when creating a new realm.

# V3.0 — The Living Realm · integration and art audit

## Verified behavior
- Actual V2.1 source generated a save with an active tactical party, a land scout party, an ongoing raid and automatic Quartermaster enabled. V3.0 validated, migrated, resumed and simulated the save for 24 hours with all systems intact.
- Fresh realm validation, eight reachable named sites on the default world, a Hall 1 site expedition, persistent villager journal discovery, one-time site decision, supply cost, busy reservation and V2.1 repeat/return rules passed.
- Full grain → flour → bread chain; iron/wood → forged kits → commissioned equipment; real transit and workshop buffer; save/restore while cart is away; named driver cannot be double assigned to a scout/raid/workplace. Full storage stages cargo without trapping drivers, and delivery resumes when storage space opens.
- One-hour synthetic staffed chain run delivered 92.3 grain, 48.8 flour, 24.4 bread and 10 forged kits, with 24.4 bread consumed. This is a controlled test setup with stocked input resources, not a promise of all player rates.
- Caravan cargo and food deducted; contract cannot be duplicated; save/restore mid-route; payment and persistent return report. Personal ambition completion, one-time XP, journal and friendships were validated. Hall 5 bread and Hall 10 trade gates checked.
- Quartermaster compatibility, protected slots, no downgrades, unique item IDs, automatic future loot, migration and offline limits retested. In 60 seeded local scout trips, 42 returned with goods and 3 returned with equipment; outcomes depend on party/site.
- Fresh 24-hour simulation: wood 302, stone 302, food 342, silver 120, no runaway passive gains. Storage cap checks passed; progression rewards and manual trade may exceed ordinary passive limits, as before.
- All runtime files parse with Node, index paths and service worker cache list are consistent.

## Actual rendering
- Native Canvas renders using the actual renderer in a VM with a small simulated DOM: opening village, mid-game sample town with 51 building definitions and a manually seeded castle, all 51 high-resolution types checked for top-edge clipping, 17 original resource icons, visible scouts and persistent map discoveries, shipment routes/markers and all new stewardship views.
- Opening preview: 1,064 visible tiles, 177 objects, 13 terrain chunks, 22.9 MB reported art/terrain cache. Sample town: 1,961 visible tiles, 501 objects, 18 chunks, 32.7 MB combined cache including previous opening frame. These are cache accounting values, not total browser memory or benchmark FPS.
- Previews are real in-engine examples (the developed town is a test arrangement with seeded resources and buildings, NOT a playthrough or bundled player save).
- Browser binary is unavailable in the test environment. Real Safari/iPhone gesture, layout and FPS testing remains unverified; no claim of physical-device QA. Rendering tests use native Canvas rather than a full browser. Art style is original locally generated illustrated isometric sprites; not a photorealistic or 3D engine.

## Remaining limitations and design decisions
- New-chain goods have real carts/drivers; other legacy goods retain the shared-store model. Caravans are independent merchant crews. Cargo and scout paths are saved at departure and not dynamically replanned mid-journey.
- Relationships are simplified friendship affinity and daily visual routines, not family simulation. Workshop production is averaged over the day, so sleep does not switch farms off. Mood affects output modestly.
- Site placement uses bounded reachable-land flood-fill. Extremely built-up legacy worlds can have fewer sites; charter trade/landmark requirements are conditional where stations are absent. No existing map size reduction or save reset is forced.
- Economy checked with controlled simulations, but prolonged human playtesting remains important for fine-tuning. Additional content should prioritize depth of land trade, richer individual personalities, and feedback rather than uncontrolled resource inflation.

---

# V2.1 — Quartermaster and frontier integration audit

- Fresh save, migration from a V2.0 save without frontier fields, save round-trip mid-scout, party reservation, supply deductions, return to work, route construction, repeat cap, recall, and offline catch-up tested with the actual game scripts in Node VM.
- Gear tests verify manual locks, compatibility, no downgrades, unique object IDs, chest redistribution, automatic assignment after loot, and opt-in defaults. Gear style affinites prefer matching professions without changing the item's actual stats.
- 60 seeded local expeditions: 42 supply-bearing returns, 3 equipment finds (conditional probability varies with party skill and visited status). Example outcomes are not a complete balancing playtest.
- In-engine UI markup and native Canvas rendering verified for settlement overview, armory, villager actions, scouting estimates and route, party markers, persistent discovered site and field reports. Syntax checked all JavaScript. No physical iPhone/Safari test; local Chromium executable is absent, so layout/gesture regression in a real browser remains unverified.
- Package both new scripts and the updated service worker. V2.1 preserves existing save version/key. Do not downgrade a save containing active scouting expeditions to V2.0. 
- Design limitations: instant recall forfeits entire trip; party follows dispatch-time route (later construction does not dynamically reroute it); scouting is abstract searching, not a new playable combat mode. Existing world art remains, only scouting visual markers/paths add to it. Further improvements should focus on distinct landmark art/animation, meaningful production chains and trade/logistics, light villager schedules, and milestone pacing based on real mobile playtests.

---

# V2.0 — The Adventurer’s Chronicle · integration audit

## Implemented
- Twelve playable turn-based tactical regions, 34 total normal floors, Veteran variants, nine environments, unique objective/guardian/chest/shrine logic; seed-based room layout variation.
- Direct selection and movement of two to four existing villagers, two action points each, six tactical roles, basic attacks, profession-based skills, focus, enemy pathfinding, telegraphed attacks, healing/revival, victory/extraction/withdrawal/defeat, XP, loot and health transfer.
- Eight talents across four two-tier branches; career titles, deterministic character origins and individual histories.
- Fourteen one-time chapter objectives, recurring village news, three renewable patron contract paths, field medicine, seasonal yield modifiers and original cart/entrance graphics.
- Retained 256 × 256 realm, all V1.4 maritime construction, timed land raids, 10/20/30-person raid limits, field orders, economy caps, storage and automatic/manual JSON save controls.

## Verified by deterministic local tests
1. All source JavaScript passes Node syntax checks.
2. 1,190 generated floor variants (35 seeds across 34 floors) have reachable entrance-to-objective, shrine, cache, exit and enemy locations, with unique monster spawn positions.
3. A deterministic fresh three-Pioneer party wins Briarwood through real movement, combat and turn processing, with 5 enemies defeated; the tested seed took 6 enemy rounds and returned real XP/loot. This is a simulation of successful tactics, not a guaranteed outcome for every player.
4. All six special abilities exercised directly: cleave, shield absorption, extended-range piercing shot, revive, area attack, field dressing.
5. Invalid active-party IDs and out-of-bounds enemies rejected by save validation. Mid-battle JSON validated after roundtrip. Withdrawal forfeits unsecured XP/resources and releases all villagers. Advanced three-floor transitions and final victory tested by simulating cleared guardians/caches; the endgame difficulty has not been exhaustively human-playtested.
6. Actual V1.4 save generated by the prior source accepted/migrated, with new campaign and guild fields initialized and original terrain retained.
7. Timed naval expedition launched and completed while active tactical party remained reserved; shared save validated before and after. Active villagers cannot be double-assigned to timed raids. Offline simulation progressed 24 hours without altering a tactical turn, and produced only one pending village event. Resource caps remained enforced in an overnight sample.
8. Talent prerequisites and stat effect, treatment cost/health, one-time renewable contract reward, village event decision, chapter/contract/character interface, available party recommendations, active board and battle controls validated.
9. Mock browser UI + native canvas exercised an actual map-coordinate tap, AP expenditure, enemy round, return/resume, mid-battle backup Blob, import, retreat, event and guild actions. Map ratio uses real canvas box; draw function uses aspect-correct transform. Actual engine artwork rendered in nine themes; preview is a montage of representative scouted encounter states using the real renderer.
10. Cached terrain, art sprites, bounded tactical effects; realm render pauses visually while tactical overlay is visible but simulation continues. Service worker cache updated to v2.0.0 and references all runtime scripts.

## Limitations / design decisions
- This is a substantial playable RPG layer, not a real-time action-combat game. Combat is turn-based to suit touch controls and strategic party decisions, and tactical scenes are separate from the isometric village map. Only one active company can be in a playable scene; the other timed raid parties and ships are independent.
- Diplomacy, neighboring AI kingdoms, permanent relationship simulations, manual naval combat and full 3D artwork are not included. Existing village artwork is retained and extended with visitor cart and adventure entrances. Tactical scenery and sprites are original procedural art.
- A real browser executable was missing in this environment. Testing used Node, a mocked DOM, and actual native canvas. The live GitHub deployment, Safari touch ergonomics, actual iPhone download/share behavior, browser performance on a very large save, and a months-long endgame balance curve still require practical playtesting. No claim is made that all battles or the entire progression curve have been human-playtested.
- A saved active adventure uses a new sentinel for party membership. Back up before downgrading; V1.x may reject a V2 save made during a battle. Updating does not delete local progress. Explicit reset starts fresh.

---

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
