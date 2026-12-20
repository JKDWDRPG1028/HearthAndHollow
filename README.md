# Hearth & Hollow — v1.2.1 · The Realm Charter
An original, offline-friendly, single-player isometric medieval settlement and idle RPG. No paid service, API keys, backend server, or external art downloads are required.

## Deploy on GitHub Pages
1. Create a new GitHub repository (for example, `Hearth-Hollow`).
2. Extract this ZIP. Upload the **contents** of the extracted folder to the root of the repository, including `index.html`, all JavaScript files, including art.js, stylesheet, icons, manifest, and service worker. You may also upload this README. Do not upload the ZIP as the only file.
3. Commit the files. In repository Settings → Pages, select deployment from a branch, choose the main branch and root folder, and save.
4. Once GitHub Pages publishes the site, open the resulting Pages address. On iPhone in Safari, use Share → Add to Home Screen for an app-like experience.

You can also serve the same files locally: run `python -m http.server 8000` from the folder, then visit `http://localhost:8000`. Opening index.html directly can work, but service workers require HTTP(S), and file-origin persistence varies across browsers.

## Updating an existing game
- Before updating, open Ledger → Export JSON to make a backup.
- From V1.1, extract the V1.2 update-only archive and replace matching files in the **same repository and existing GitHub Pages address**. Keep all other files, especially art.js and the icons.
- From V1.0 or for a fresh installation, use the full V1.2 archive.
- Commit, wait for Pages to publish, then refresh/reopen the game while connected to the internet. The offline cache version has changed.
- V1.2 retains the V1.1 save key, schema version, world and graphics preferences; new fields are filled during migration. Existing Hall levels are respected. Charters apply only when progressing through future thresholds, not retroactively.

## V1.2.1 display fix
- The map canvas follows its real on-screen dimensions through orientation and browser layout changes; graphics are rendered with the correct aspect ratio.
- Short landscape screens use smaller controls and a narrower management panel to give the map more room.
- From V1.2, the display-fix-only ZIP replaces renderer.js, style.css, and sw.js. No economy, progression, art or save changes.

## New in V1.2
- Eleven realm charters at Hall levels 5, 10, 15, 20, 30, 40, 50, 60, 75, 90 and 100 require increasingly developed population, workplaces, industry, research and landmarks. The first four require specific staffed industries. Current requirements and suggested next steps are shown in Build.
- Resource and Hall costs have been rebalanced. Feeding the settlement comes before using food for crafting. Hunger lowers morale and production rather than permanently killing villagers. Upgraded workplaces are more attractive, advanced trade unlocks gradually, and research bonuses now target their stated activities.
- Each of the 12 expeditions has Standard, Veteran and Heroic modes (36 variants). Advance through successful clears and Hall levels. First victories earn extra rewards and guaranteed treasure. Repeated short trips no longer disproportionately grant XP. Diverse combat parties receive a synergy bonus. See the forecast before dispatching.
- Expedition journal, suggested party, searchable roster and searchable, paginated treasure chest; unwanted treasure may be sold.
- 36 achievements (27 new). The foundations milestone now requires newly built functional buildings rather than starter roads.
- Searchable building catalogue, repeat placement, bulk upgrades of up to five levels on eligible buildings, bulk recruitment of 1/5/10/25 settlers, and fill-workplace action using unassigned laborers.
- Indexed building counts, staffed-workplace production, adaptive elapsed-time simulation and less frequent autosaves for very large settlements. Large save data avoids redundant localStorage writes where IndexedDB is available.
- Detailed audit and test report: AUDIT.md.

## Graphics introduced in V1.1 (retained)
- Original detailed isometric pixel-style graphics for all 34 buildings with architectural upgrades visible in tiers, stone courses, roof tiles, timber beams, windows, banners, battlements, crops, tool racks, etc.
- Distinct character sprites for all 26 professions, with tools, weapons, robes, armor, and selected level/gear visual milestones.
- Scenic foliage, detailed textured ground, rock formations, visual biomes, flowing-water highlights, smoke, fires, glowing windows, rain, mist and snow.
- Four cosmetic seasons; auto cycles every six game days, or choose a manual season. Auto day/night and optional manual daylight/night. Northern highlands visually retain winter terrain. These effects do not modify the economy or buildable terrain.
- Tap ⚙ on the map toolbar to open graphics preferences. Performance simplifies visuals and minimizes the render resolution and effects; Balanced is the default; Immersive increases available resolution, lighting and particles. Zoomed-out forests and rocks use batch-drawn overview silhouettes, and distant terrain is rendered at reduced resolution.
- Terrain chunks and reusable art are cached and evicted with explicit memory budgets. Performance: up to 12 MiB terrain plus 12 MiB sprite cache; Balanced: 24 + 12 MiB; Immersive: 32 + 12 MiB. These are texture-cache budgets, not total browser memory.
- Diagnostics in graphics settings show recently visible objects and texture cache size. Real-world performance depends on the device, camera zoom, settlement density and browser.

## Controls
- Drag the map to pan; use pinch, mouse wheel, or +/− to zoom.
- Tap a building or villager to inspect it. Use the atlas or coordinates to explore.
- In Build, choose a construction type and tap an available tile; select the placed structure to upgrade it. Use the Hall button to progress your realm.
- In People, recruit settlers, assign professions, train gathering/combat, and equip discovered treasure.
- In Quests, select a party and send them to explore. More quests unlock as the Hall grows. Expeditions resolve automatically; they are not live-controlled battles.
- Research grants permanent bonuses. The Ledger includes net resource flow, history, trade, achievements, and backup/import.
- The pause button stops active simulation for the current session.

## Scale and progression
- 1,024 × 1,024 procedurally generated tiles (1,048,576 total), generated only as needed. Terrain is deterministic; save files hold only changes and simulation state.
- Start around the Founders’ Hall. The Hall’s claim expands with level. At Hall 22, place Frontier Outposts anywhere on suitable dry land to claim remote districts.
- 34 construction types; 100 Hall levels; most structures have 20 upgrade levels. Larger buildings use up to 4 × 4 tiles. Advanced unlocks include castles, cathedrals, palaces and an Imperial Bastion.
- 26 professions; individual settlers have 100 character levels, 50 mastery levels per profession, 30 gathering and 30 combat skill ranks, and 20 equipment improvement tiers. Treasure slots: weapon/tool/charm, with six rarities from Common to Mythic.
- Thirteen resource types, 12 repeatable expedition destinations with 36 difficulty variants, 13 research upgrades and 36 achievements.
- Population ceiling: 5,000 named villagers. Structure ceiling: 100,000 (limited in practice by land, housing, economy, mobile performance and save size). The world is a design capacity, not a promise that a specific phone can render or simulate a maximally populated empire at high frame rate.
- Time advances while open. The game simulates up to 24 hours of elapsed real time when reopened. Working villagers gather and earn XP, food is consumed and completed expeditions return. Offline time is capped intentionally. No villager permanently dies in this release.

## Privacy and backups
Progress is stored locally per browser and site origin. IndexedDB provides a larger durable storage path, with localStorage fallback/mirror. The game does not upload saves, and a different device/browser does not automatically share progress. Use Ledger → Export JSON often and Import JSON to restore. Browser/site data deletion can erase local saves. On shared devices, other users of the same browser profile may be able to access local progress.

## Implementation
- data.js: building, profession, quest, resource, research and achievement definitions
- engine.js: procedural terrain, state, economy, population, upgrades, quest outcomes, loot, save validation and storage
- renderer.js: original procedural isometric canvas art, camera and input
- ui.js: game panels and actions
- style.css: responsive desktop/mobile layout
- art.js: original procedural art, texture and sprite caching
- sw.js: offline cache

Version 1.2 is a balance, progression, management, and simulation-performance update to the original playable foundation. Graphics are lightweight procedural pixel-style artwork; villagers use simple animated walking/commuting rather than obstacle-aware pathfinding. Building progression and quest balance are updated. The renderer and core game regression tests passed under a native canvas test harness, including zoom modes, seasons, 34 building types and 26 profession sprites; real iPhone browser performance has not yet been measured. Multiplayer, live combat control, detailed family/aging systems, and sound are not implemented.
