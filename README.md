# Hearth & Hollow — v1.0
An original, offline-friendly, single-player isometric medieval settlement and idle RPG. No paid service, API keys, backend server, or external art downloads are required.

## Deploy on GitHub Pages
1. Create a new GitHub repository (for example, `Hearth-Hollow`).
2. Extract this ZIP. Upload the **contents** of the extracted folder to the root of the repository, including `index.html`, the three game scripts and UI script, stylesheet, icons, manifest, and service worker. You may also upload this README. Do not upload the ZIP as the only file.
3. Commit the files. In repository Settings → Pages, select deployment from a branch, choose the main branch and root folder, and save.
4. Once GitHub Pages publishes the site, open the resulting Pages address. On iPhone in Safari, use Share → Add to Home Screen for an app-like experience.

You can also serve the same files locally: run `python -m http.server 8000` from the folder, then visit `http://localhost:8000`. Opening index.html directly can work, but service workers require HTTP(S), and file-origin persistence varies across browsers.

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
- Thirteen resource types, 12 repeatable expedition destinations, 13 research upgrades and 9 achievements.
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
- sw.js: offline cache

Version 1.0 is a first playable foundation. Graphics are lightweight procedural artwork; villagers use simple animated walking/commuting rather than obstacle-aware pathfinding. Building progression and quest balance are designed for long-term play but should be tuned through real playtesting. Multiplayer, live combat control, detailed family/aging systems, and sound are not implemented.
