# Hearth & Hollow — V3.1 · Elder Realms

An original, offline-friendly, single-player medieval settlement and idle RPG. No server, account, paid API, or remote art assets are required.


## V3.1 — Elder Realms art overhaul

**Installation:** Before updating, export your existing realm in **Ledger → Export JSON backup → Download JSON**. If you already have V3.0, upload the contents of the V3.1 update-only ZIP to the same repository root, replacing matching files. For a fresh install or an older game, use the full ZIP. Keep all eleven `elder-*.webp` files, both `elder-art.js` and `elder-atlas.js`, and the updated `sw.js` together with `index.html`. The pack is flat, so no artwork subfolders are needed. After GitHub Pages finishes publishing, reload the game. The service worker changes cache version to 3.1.0 so the old visuals are not retained indefinitely. Opening the local HTML file also works with the existing local-file limitations of browser storage.

**Nothing has been reset.** The game rules, progression, storage limits, assignment and delivery systems, scouting, auto-equipment, raids, tactical adventure, naval travel, world generation and JSON save schema are unchanged from V3.0. Existing V3.0 progress remains valid at the same site origin. The option to start over is still available in the Ledger, but is not required.

### What changed visually
- Eleven original compressed artwork atlases: 169 original generated painterly pixel-art cells (including material textures, character portraits, world sprites, gear, monsters, buildings, ships, ruins, and vegetation). All are bundled locally; there are no external image requests.
- Realistically proportioned buildings with expressive weathered timber, roof tiles and masonry, including distinct cottages, workshops, farms, royal landmarks and waterfront facilities. Hall stages have different silhouettes, and selected building families advance with foundations, banners, and new materials.
- Richly textured meadow, forest, snow, autumn, cobblestone and water. Tile geometry and exact waterfront rules remain the same. Shore edges derive from the actual river grid, not art boundaries. Trees, ruins, camps and ships now share the same atmospheric material palette.
- Detailed role-based portraits in villager profiles, readable miniatures on the map, subtle motion poses, illustrated gear in the treasure chest and equipped slots, textured tactical floors, more realistic enemies, and darker, bronze-and-leather UI colors.
- Tall buildings are selectable by their actually rendered opaque artwork; build placement, movement orders and navigation still use the original tiles. Connected roads and bridges keep their correct functional geometry.
- Existing day/night, season, weather, zoom and graphics controls remain. Performance mode reduces terrain detail, disables costly atmospheric effects, and keeps the new sprite artwork. Balanced is recommended on phones; Immersive provides the fullest look.

### Performance & limitations
The compressed art sheets are installed with the game, decoded once, and reused by the existing bounded sprite and terrain caches. Unavailable optional atlas images fall back to original procedural art rather than preventing the game from starting. The Graphics panel reports cached render memory separately from decoded atlas memory. Cold terrain generation may cause a brief pause during the first visit to a region; dense scenes reduce sprite resolution automatically.

Portraits are profession-based original illustrations (not unique portraits of every individual), with some specialist roles sharing visual families. New world characters use small animated stance/bob variations rather than fully hand-drawn multi-angle animation. Some seasonal or upgrade variations retain procedural decorations. Actual performance on a physical iPhone/Safari has not been measured; see AUDIT.md for the native Canvas test results.

## V3.0 — The Living Realm (historical release notes)

This is the largest integrated design pass since the playable adventure release. The release is still a portable, dependency-free static game for GitHub Pages. No external server or asset fetch is needed.

**Install:** For V2.1 users, export a JSON backup from **Ledger → Export JSON backup**, extract the V3.0 update-only archive and replace its files in the existing GitHub repository. Make sure all three new scripts (`realm.js`, `realm-ui.js`, `storybook-art.js`) are uploaded; the updated service worker references them. For a new installation or any earlier release, extract the full package into the repository root (including `.nojekyll`). Existing V2.1 progress is supported; older saves must pass the existing validation. Do not downgrade an upgraded save to V2.x; backup first. For the intended progression experience a new realm is optional.

### Illustrated Elderwood
- Original, redrawn isometric buildings in limewashed timber, hand-laid stonework, shingle/slate roofs, window shutters, roof dormers and decorated workshops. A tiered Hall becomes a fortified keep; castles, cathedral, palace, and sanctum receive detailed monumental silhouettes.
- Original, shaded botanical tree sprites, more richly varied terrain and water colors, connected cobbled footpaths, orchard gardens, wells, civic plazas and lanterns. Working mills turn, forge sparks flicker, people and shipment carts visibly move.
- Original resource icons, refreshed application icon, warmer UI, compact Settlement dashboard, and an expand-map control. Balanced, Immersive and Performance presets still use bounded sprite and terrain caches; new graphics are drawn locally. No raster asset downloads.
- Use the **⛶** map button to expand / restore the viewport. Tap a villager or building to restore its inspection panel.

### Start with food and purposeful jobs
1. Regular farms continue producing ordinary food as before. A given villager remains assigned until reassigned or their workplace becomes invalid; expedition and delivery commitments temporarily suspend work. Health, storage limits and available inputs still apply. Output represents a daily average.
2. At Hall 2 build a **Golden Wheatfield** and employ a Farmer. At Hall 3 build a **Stone Grain Mill** and a **Hearth Bakery** and assign a Miller and Baker. Grain becomes flour, flour plus fuel becomes bread. Bread can satisfy up to 65% of resident food consumption. Ordinary food remains needed.
3. Grain, flour, bread and forged kits require physically recorded delivery trips. Workshop stock waits for a carrier. An available Laborer or worker is reserved as the named cart driver until the return leg. Each cargo carries goods to the nearest reachable Hall, granary, storehouse or outpost; roads reduce its travel time. Workshops stop when their local buffer fills. If shared storage is full goods stay reserved in a staging queue without trapping the driver. Existing wood, stone, masonry and other V2.1 outputs continue to use the original shared inventory.
4. At Hall 8 build an **Armorer's Forge**. Iron and timber are transformed into forged kits; commission swords, bows, staffs, axes, kits or pendants. Forge level 5 and 10 unlock better commissioned gear, and the Quartermaster handles auto assignment.
5. Open **Build → Settlement → Production** to see stock, delivered totals, carts and their drivers, and find the next workshop.

### A living population
- Every villager gains one of eight personality descriptions, one of five individual ambitions, a mood, friendship affinity, current routine and a short persistent journal. Shared homes and workplaces develop friendships over time; health, housing, food, assigned work, social ties and civic amenities influence mood and a small production multiplier.
- Residents follow a simplified morning/work/evening/rest cycle, visit their neighbors and civic meeting places in the evening, and work at averaged rates so the idle economy is stable. Ambitions pay a one-time XP reward, not recurring free XP.
- This is a light village-life simulation, not a complex marriage, dynasty, child-rearing or individual shopping simulation.

### World journal, hazards and caravans
- Eight authored landmark types are placed on reachable dry tiles, including a sacred willow, waystone, trading camps, barrow, cloister, fallen-star observatory and ruined keep. Select them in **Build → Settlement → World**, plan a scouting party, and discover them by reaching the tile. Each site presents a one-time decision. Some preserve shrines or lore to grant modest permanent bonuses. Named ruins and standing stones have their own original sprites.
- Scout near a monster raid site for a riskier search and a better chance of gear. Scouting, tactical adventures, 10/20/30-person raids, and ships remain separate systems.
- Discover Foxbridge at Hall 5 or Greyfen at Hall 12 to open trade contracts. A staffed Market is required. Cargo and food provisions leave immediately; caravans follow a visible route and return after approximately 35 or 90 minutes plus travel. Contracts rotate per in-game day and cannot be accepted twice. Existing instant trade remains available in the Ledger.
- Departures, return times, decisions, routes, drivers, gear and inventory state persist through JSON backups and the existing 24-hour offline simulation cap.

### Stewardship and difficulty
- Five additional milestone arcs cover settlement, bread production, exploration/trade, fulfilled ambitions/forged gear, and building a sovereign kingdom.
- The Hall 5 charter requires at least 5 locally delivered bread consumed; Hall 10 requires one returned Foxbridge caravan if its station exists; Hall 20 requires up to 3 landmark decisions; Hall 30 requires 3 fulfilled ambitions and 3 returned caravans if a trading station exists. These supplement existing Hall charters rather than allowing instant advancement with raw materials.
- Current Chronicle chapters, actionable priorities, Ledger and save export, world atlas, profession training, building upgrades, naval routes, tactical dungeon combat, recruitment and treasure gear remain available.
- New buildings are Wheatfield, Stone Grain Mill, Hearth Bakery, Armorer’s Forge, Village Well, Orchard Garden, Civic Square and Roadside Lantern. There are 51 building types in total, 17 tracked resources, 8 named landmarks and 5 additional stewardship milestones.

### Scope notes
- Logistics is deliberately bounded: at most 64 new-chain carts, each with a named available driver. It uses real recorded land routes and inventory delivery, but does not individually transport all legacy materials. The recorded route is kept for the journey rather than recalculated for every construction change. Trade caravans are merchant crews managed by the staffed Market; they are not assigned combat parties.
- Real browser/device performance varies; try the existing Performance setting on lower-power phones. See AUDIT.md for the actual tested behavior and remaining limitations.

## V2.1 — The Quartermaster & Frontier (previous release)

**Upgrade from V2.0:** extract the V2.1 update-only package over the existing repository. Include both new scripts, `frontier.js` and `frontier-ui.js`, and replace the updated HTML, JavaScript, CSS and service worker. For any earlier version use the full archive. Keep a JSON backup before updating. Existing V2.0 equipment remains protected and existing saves are accepted without a reset.

### Quartermaster
- **People → Quartermaster**, or the Treasure chest on Adventure. Auto distribution is off by default. Enable it to distribute current gear and future loot, or review and apply recommendations manually.
- Matches weapon and combat charms to combat professions, gathering tools and charms to productive villagers, and prefers relevant named weapon/tool styles. Never takes gear from a busy adventurer, replaces a protected slot, or downgrades a bonus. Swapped gear returns to the chest and may be passed along to another villager. No selling by the quartermaster itself; the existing 2,000-item chest overflow policy still applies.
- Manually equipped or removed slots become protected; profile buttons toggle protection per slot. Auto equipment does not override manual builds.

### Land expeditions
- Open **Adventure → Scout the land**, or send an eligible villager from their profile. Choose one of three expedition tiers, select a dry target on the map (or Find a promising site), select a party, review food cost, travel time and discovery chances, then dispatch.
- Local foraging (Hall 1, up to 2 villagers, 30 minutes plus travel); Frontier survey (Hall 5, up to 4, 90 minutes plus travel); Deep wilderness (Hall 12, up to 6, 4 hours plus travel). Start with one simultaneous mission; 2 at Hall 8 and 3 at Hall 20.
- Party leaders and companions visibly travel the recorded walkable land route and return; discoverable sites are marked on the map and atlas. A party searches while at the destination. Villagers cannot produce at home or go on another raid while away. They return to their previous workplace or resume a valid field order.
- Actual biome, role, level, gathering/combat gear and prior visits influence finds. Scouting may yield food, wood, stone, herbs, silver, and later ore, lore and relics, plus occasional Uncommon through high-rarity equipment. Empty-handed returns and minor injuries are possible; no villager deaths. Repeated visits reduce rewards and loot chances. Party can be recalled immediately (forfeit food and discoveries); stop repeating without interrupting current trip. Repeats are limited to three additional trips, each paid separately and contingent on supply and health.
- Expedition timings use saved game simulation, including the existing 24-hour offline catch-up. Reports, known sites, party assignments, armory settings and locks are all included in JSON backups.

### Presentation refinements
- Settlement overview exposes net food/wood/stone production, local workforce, stationed workers, away count, and relevant actions. Realm objectives are grouped in a collapsible section, Maritime guidance shown in its own category. Tactical combat, scouting, and raids/voyages have separate tabs. Live refreshing maintains the current panel scroll position and expansion state.
- This is an interaction/clarity pass, not a complete replacement of the V2.0 art engine. A future major release should emphasize handcrafted landmark sprites, richer village schedules and a coherent economy and campaign, rather than simply adding new screens.

## V2.0 — The Adventurer’s Chronicle (previous release)

This expansion adds a genuinely playable tactical RPG to the settlement. The original kingdom, individual villagers, waterways, resource limits, land raids and ship voyages remain connected. This is a static, original JavaScript game requiring no server or external assets.

### Start playing immediately
1. From a new Hall 1 village, open **Adventure → Explore & fight**, or select **Explore now** in the Realm Chronicle. The Briarwood Trail is unlocked from the beginning. No combat building is required.
2. Select two to four healthy villagers. Suggest chooses a suitable company (normally three for Briarwood); the starting casual laborers are perfectly capable Pioneers. Check the food supplies and choose Enter adventure.
3. Tap a numbered hero or their party card to select them. Each living hero receives two action points per round. Choose Move, then tap a highlighted reachable tile (one action). Tap a visible enemy in attack range to attack (one action). A hero with no actions left automatically gives control to the next ready hero.
4. Special abilities consume one action and one focus. Pioneers can heal themselves or an adjacent ally; Warriors can cleave; Guards shield allies; Hunters/Scouts/Archers have piercing shots; Clerics/Paladins can heal and revive; Mages can blast an area. Tap the ability, then its target if required. Some abilities act immediately around the selected hero.
5. End round lets alerted enemies move, attack or support their allies. Orange marked tiles show a guardian's telegraphed crushing attack. Get out of the indicated area or seek cover before ending the next round.
6. Defeat the floor guardian, move beside the golden objective cache, recover it, and approach the marked exit. Tap **Descend to next floor** or **Extract victorious**. Optional caches give supplies; the Wayfarer shrine can heal the company or restore focus once per floor. Defeating all enemies gives a small bonus.
7. Victory returns materials, experience and possible RPG equipment to your actual settlement. First clears grant a talent point to each company member; further victories earn points periodically. Defeated or retreating parties recover no unsecured XP/resources. Injured villagers recover over time or can receive field medicine (3 herbs, 6 food, +30% health).

**Realm ↩** returns to the village with the adventure saved exactly as it was. Resume from Adventure whenever you like. The village continues generating materials and resolving long raids/ships while active exploration is open or suspended, within the original 24-hour offline limit. **Withdraw** ends the expedition and forfeits its unsecured loot. There is no permanent villager death in this version.

### The campaign
Each destination must be unlocked through the Hall and the preceding destination's normal victory. Veteran mode is unlocked by winning that area's normal mode and brings stronger enemies with higher rewards. Layouts, enemy placement details and reward rolls vary by expedition seed. The top-down tactical maps are separate explorable regions; the 256 × 256 realm map retains its isometric building view. Gold diamond entrance markers on the realm and atlas open the corresponding adventure.

| Destination | Hall | Floors |
| --- | ---: | ---: |
| Briarwood Trail | 1 | 1 |
| Lantern Barrow | 3 | 2 |
| Ironfang Delve | 6 | 2 |
| The Broken Keep | 10 | 2 |
| Frostglass Sanctum | 16 | 3 |
| Wyrmspire Depths | 25 | 3 |
| Whisperfen Mire | 35 | 3 |
| The Sable Mausoleum | 45 | 3 |
| Blackiron Citadel | 55 | 3 |
| Stormglass Vault | 65 | 4 |
| Emberheart Chasm | 75 | 4 |
| The Astral Throne | 90 | 4 |

There are 34 floors across the normal campaign, with Veteran variants and replayable procedural layouts. Twenty monster definitions include melee foes, ranged enemies, healers and telegraphing guardians. Terrain palettes include forest, crypt, cavern, fortress, frost, ember, marsh, dune and astral environments.

### Characters and the living village
- Villagers have persistent origins, adventuring titles, individual adventure histories, kills and victory records. Existing occupation mastery, skill training, equipment, traits and health influence tactical statistics.
- Eight three-rank adventure talents form four basic branches (constitution, attack, focus, movement) and advanced perks (shield, guardian damage, special-ability power and vision). Advanced talents require rank 2 of their associated basic talent. To learn one, open People → selected villager → Adventure talents.
- Fourteen Realm Chronicle chapters connect settlement construction, maritime development and active exploration. Claim each once upon completion.
- Village news offers two consequential choices or the option to decline. A visible visitor cart appears near camp while an event awaits resolution. One event can remain pending offline; no multiple-event surprise penalties. Further events appear approximately 30–45 real-world minutes after a choice.
- Renewable fellowship contracts offer active-adventure, successful combat, or delivery objectives. Choose one patron at a time; claim to earn reputation and supplies, and unlock progressively higher contract ranks. New contracts appear 15 minutes after completion.
- Seasons now influence passive timber and food production: winter reduces food output by 15% and timber by 7%; autumn gives a modest harvest bonus. Storage limits and worker upkeep remain. Missions require food and villagers cease passive production while away.
- Active adventure art includes original scenery, distinct monster silhouettes, area warnings, fog-of-war, visible/remembered terrain, movement highlights, attack animations, hit numbers, health bars, and shrines/caches. Realm art keeps the original detailed isometric style with adventuring entrances and visiting cart artwork.

### Existing save / JSON migration
The original save key remains active. A V1.4 save can be restored and initialized with the new campaign, while preserving its kingdom and prior history. Older maps remain legacy terrain as before. For the intended opening experience, back up before using **Ledger → Start a new realm → Reset game**. V2.0 also includes the full tactical battle state in JSON exports, so a party can resume mid-adventure after import. A V2.0 save containing an active adventure should not be downgraded to V1.x.

### Controls at a glance
- Realm: drag/pinch; tap structures or villagers, use Atlas or Home. Gold adventure markers lead to tactical destinations.
- Adventures: tap party card, highlighted tile, enemy, or ability target. End round when ready. Keyboard numbers 1–4 choose party members, E ends the round, Esc returns to the realm.
- Mobile: the tactical map remains square, fits the available viewport, and has a separate scrollable panel. The actual browser/share behavior is controlled by the device.

## V1.4 — Rivers & Realms

**Starting fresh:** Open Ledger (top right), then Start a new realm → Reset game and confirm. This is optional; installing the update does not automatically erase a prior save. Fresh worlds have two large lakes, five streams/tributaries, a wide river and a southern coast, with a bank within Hall 2 territory. Older saves retain the earlier terrain to protect existing structures. The six naval destinations require a fresh waterways realm.

**Getting started with ships**
1. Raise the Founders’ Hall to level 2. In Build → Maritime, use Find shoreline to bring the nearest legal riverbank into view.
2. Place a River Dock on dry land directly adjoining water; place a Stone Path beside it. Bridge segments can cross streams and rivers and support land travel while boats pass beneath.
3. Tap the dock and commission a River Skiff. Ship construction continues with simulation time, including up to 24 hours of offline progress.
4. When ready, choose Plan voyage, select the destination and a crew, and review food supplies and success chance. Voyages last hours, reserve the ship and crew, and return experience, materials and possible treasure. Ships visibly follow navigable water routes and return to their reserved berth. Tap a ship on the map to inspect its home port.
5. Expand to shipyards, harbors and naval arsenals; deep-draft boats require deep berth water and a connected deep-water route. Each waterfront structure requires shoreline access, and ships require an adjacent road. Road and bridge tiles can be linked back to town. Port berths are finite, shared shoreline tiles cannot be double-booked, and a port with ships cannot be dismantled.

| Vessel | Hall level | Crew | Commission time | Home port minimum |
|---|---:|---:|---:|---|
| River Skiff | 2 | 4 | 20 min | River Dock |
| Oak Longboat | 5 | 8 | 45 min | Shipwright’s Yard |
| Merchant Cog | 8 | 12 | 1.5 h | Stone Harbor |
| Riverwind Caravel | 14 | 16 | 2.5 h | Stone Harbor |
| War Galley | 20 | 20 | 4 h | Royal Naval Arsenal |
| Royal Carrack | 30 | 30 | 6 h | Royal Naval Arsenal |

Six new naval expeditions range from 3–12 hours at normal difficulty. Veteran and Heroic missions extend the time further and require prior clears. A ship has its own independent crew capacity; the land raid system retains the 10/20/30 gates. These are timer-based RPG expeditions, not manually controlled sea battles. A fishing pier employs Fisher villagers on natural shorelines.

**Graphics:** New original cached sprites for six waterfront structures and six vessels; differentiated stream, river, lake and ocean colors; broken foam lines, reeds and rocky shoreline details, textured decks, stone quays, rigging, sails and wakes. Balanced now enables high-resolution sprites in more close-up scenes. Immersive remains the highest quality, and Performance reduces the rendering load. No remote image dependencies.

**Save & backup:** Ledger → Export JSON backup is now the first card. Use Download JSON, Share / Save to Files (if supported by the device), or Copy JSON. A manual text fallback works if clipboard permission is unavailable. Import JSON selects a saved file; Paste JSON accepts copied backup text. Always retain an external backup. The browser's download/share implementation controls the destination.

## Update an existing game
1. Open Ledger → Export JSON backup to make a backup before changing files.
2. If you are running V1.4, extract the V2.0 update-only archive and replace the same files in your existing GitHub repository. Keep the existing icons, manifest and .nojekyll. For an earlier release or a new game, use the complete V2.0 archive.
3. Commit the files, wait for GitHub Pages to finish publishing, and reopen or refresh the game while connected.
4. Use the same GitHub Pages URL and browser profile. This version uses the same save key and migrates older saves.

**Map migration:** New realms are 256 × 256 tiles (65,536 tiles), one sixteenth of the original area. Older realms are center-cropped to the smallest supported map that contains every existing structure. If a distant outpost or structure would be lost, the game preserves a larger map instead. Existing building coordinates are translated when the map shrinks; terrain is evaluated at the equivalent original coordinates. The camera is brought inside the new map. No structures, established Hall levels, villagers, equipment, or accumulated resource balances are deliberately deleted during migration.

**Previous oversupply:** Existing stock above the new capacity is protected. Passive production stops for that resource until quantities fall below capacity. Food consumption and crafting still use existing stock. To voluntarily trim only quantities above the new storage limits, open Ledger → Resources & net flow → Review excess supplies, review the quantities, and confirm. Export first; trimming cannot be undone except by restoring a backup. For the full new difficulty curve, a fresh realm is optional (export/save your original first).

## Controls
- Drag to pan; pinch, wheel or +/− to zoom. The aspect ratio adapts to portrait and landscape.
- Tap structures and villagers to inspect them. Use the atlas or Home to navigate.
- Build: choose a structure and tap a legal location; inspect existing buildings to upgrade them or fill workplaces. Repeat placement is available.
- People: recruit, choose professions, choose specific buildings, train, equip treasure, or issue field orders.
- Field orders: open a villager profile, select an eligible task and tap a suitable, accessible tile inside claimed territory. The villager takes a real time-based route and begins earning output after arrival. Recall sends them back to camp along a route. Field orders replace a person's previous workplace; choose a workplace again to return to specialized production.
- Raids: select a destination/difficulty, choose a party, inspect supplies, success chance and duration, and dispatch. Raid sites are marked on the atlas and illustrated on the map. Raids resolve automatically. Workers pause output while away, resuming assignments when they return (field workers travel back to their destination).
- Research, trade, resource balances, storage, achievements, journal and backups are in the panels.

## The new economy
Rates are in real minutes, before individual modifiers. Some examples:

| Profession | Previous common base rate | V1.3 base rate |
| --- | ---: | ---: |
| Woodsman | 16 timber/min | 1.45 timber/min |
| Mason | 17 stone/min | 1.35 stone/min |
| Farmer | 20 food/min | 2.20 food/min |
| Merchant | 16 silver/min | 0.80 silver/min |

Production from laborers and specialized buildings is reduced. Building production upgrades grant +12% per level instead of +36%; villager skill and gear modifiers grow more gradually. Productive work/training XP is significantly reduced. Full storage stops passive accumulation and prevents craftsmen from needlessly consuming inputs; productive workers earn XP. Food consumption is balanced against the reduced rates. Hunger reduces morale and output without permanently killing villagers.

Three new structures: **Storehouse** (materials), **Granary** (food), and **Treasury** (silver/lore/aether/relics). Capacity scales with Hall level and storage upgrades. Expeditions and achievements may deliver rewards over capacity; these remain safe, but passive production cannot add more until space opens. Trade purchases require space. Manage stocks through the ledger. A tiny starting camp has storage for 302 wood, 302 stone and 342 food; later settlements have substantially larger capacities.

## Long-term progression
- 100 Hall levels, 11 charters, 37 building types, 26 professions, 13 research projects, 36 achievements.
- Hall upgrades take real construction time and finish while the game is open or during eligible offline elapsed time. Resources are paid at the start. One Hall project can be underway.
- Charters require population, functional construction, staffed industries, research, outposts and landmarks. From Hall 10 onward, increasingly advanced raid victories are required, and late charters need distinct Veteran raid victories. Existing Hall levels are grandfathered.
- Normal Hall-level gating, recruitment, housing, training, material chains, skills, treasure and individual character progression are retained.
- Standard raids last 2–12 hours. Veteran raids last 1.35× as long; Heroic raids 1.7× (up to 20h24m). Each party carries food rations for the journey, allowing the rest of the settlement to keep working.
- Party capacity: 10 initially; 20 with Hall 12 and Barracks; 30 with Hall 25 and Stone Citadel. Parallel raid slots: one initially, two at Hall 12, three at Hall 30. You may send fewer people.
- Three difficulties for 12 destinations, first-clear loot bonuses, party synergy, defensive/healing roles, and treasure. Higher difficulties unlock through successful clears and Hall advancement.

## Graphics and performance
Refined original isometric pixel-style art: richer vegetation, shadows, terrain textures, water, building yards and storage structures, illustrated raid sites, varied character equipment, task poses and routes. Seasonal appearance, lighting and three graphics quality modes remain. Immersive (and close, light Balanced scenes) draws building, character, vegetation and raid-site geometry at twice the native sprite resolution, with automatic fallback for dense views to protect cache budgets. The map and cached art have bounded memory budgets. If a phone struggles with density or particle effects, use Performance mode.

Field orders use bounded four-directional pathfinding with lower traversal cost on roads, avoiding water and solid buildings. Assigned workplace commuters visually follow cached routes; workplace production is not delayed by decorative daily commutes. If a normal commute route cannot be found, a villager stays near home visually; explicit field orders require a valid route before they can start. Simultaneous raid battles are timer-based rather than manually controlled combat.

## Save & privacy
Time advances while open; up to 24 hours elapsed time is credited on reopening. Production, construction, orders and raids share that simulation. Local IndexedDB/localStorage saves are specific to the browser and site origin; they do not sync across devices. Export JSON regularly. Do not clear website data without a backup.

## Fresh GitHub Pages install
Create a repository, extract the **full** archive, upload its contents to the repository root, commit, then enable Pages from the main branch/root. Open the Pages address in Safari or another browser. On iPhone, Share → Add to Home Screen makes an app-like icon. Do not upload only the ZIP.

For local testing, run a static HTTP server from the extracted folder. No compilation or third-party downloads are needed.

See AUDIT.md for test details and known limitations.
