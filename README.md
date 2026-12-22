# Hearth & Hollow — Reborn (v0.1 prototype)

A new standalone, original 3D take on Hearth & Hollow. The old 2D game remains a separate project. Reborn starts a new kingdom and uses a different save key; old saves cannot be imported.

## GitHub Pages installation
1. Extract the ZIP; do not upload a ZIP as the website.
2. Create a **new** repository, for example Hearth-and-Hollow-Reborn.
3. Upload every extracted file directly into the root of that repository. All files are flat in this archive.
4. In Settings → Pages, deploy from the main branch and / (root). Wait for GitHub Pages to publish, then open the published URL in a modern browser with WebGL enabled.
5. On a phone, use landscape or portrait; landscape offers more room. The game starts at Medium graphics. Ledger → Settings offers Low, Medium and High. Use Low if performance is poor.

The engine and textures are included locally. No external scripts, API keys, paid engine or multiplayer server are required. The site can run offline after its first successful cached visit on browsers supporting service workers.

## Getting started
* Your initial village has a hall, cottage, farm and lumber camp. Torren and Sigrid start as active workers. The other three are the combat company.
* Tap open ground to move the highlighted company; tap an enemy to order an attack. Drag to pan, pinch or scroll to zoom, use rotation buttons to change view, and use Follow to keep selected villagers in sight.
* Tap a villager once to select them. Tap the selected villager again, or use People, to inspect the profile. Add/remove villagers to/from the company in profiles; desktop Shift-click portraits also toggles group membership. Companies can contain up to five people.
* Build → choose a structure → tap eligible ground. Continuous placement is on by default. Cancel when finished. Tap an existing structure to inspect and upgrade. Buildings take time; upgrade the hall to unlock more. Docks require suitable waterfront ground.
* Open People → villager profile to train a profession (costs food and silver), assign a matching workplace or improve equipment. A villager actually walks to that workplace and then gathers resources. Assign a new job to return them to work after adventures.
* Select your company, tap Travel to ruins and keep watching the party cross the region. They may stop to defend themselves. The barrow is a separate playable 3D dungeon; defeat its guardian, then use Return outside to walk back to the exit and return to the village.
* Orders contains abilities; pause the simulation whenever you need to inspect or issue orders. Defeated villagers are routed to recovery at the hall or an infirmary.
* Ledger contains the resource information, graphics settings, JSON export/import and new-game options. Export periodically; local saves are specific to the browser and site origin.

## Scope and expectations
This is a vertical slice, not a complete conversion of the older game. It has a compact 60 × 60 tile overworld, a 28 × 28 tile dungeon, nine initial enemies and four starting structures; eight professions and a dozen placeable structures are represented. Buildings and terrain use original stylized low-poly 3D models and tiled texture materials; portraits are reused from our previous original game. More detailed bespoke assets, larger regions, roaming pirate/Viking/Jotun/dragon faction territories, large raids, naval expeditions, extensive gear inventories, and the full late-game kingdom economy remain future work. Docks and a river exist, but sailing is not yet implemented.

Resources have storage caps and run only with appropriate workers at the workplace; offline production is capped at 30 minutes, and offline combat is disabled. Progress is deliberately slower than in the old game, but campaign-scale balancing will require playtesting.

## Testing notes
See TESTING.md for tests and limitations. This prototype is designed for a modern WebGL browser; a real-device performance and artwork pass is required before expanding it.
