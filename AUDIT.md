# Hearth & Hollow V1.2 — Balance and technical audit

## Scope
V1.1 game code, resource economy, building and professional progression, expeditions, loot, achievements, world scaling, local persistence, graphics regression, and management UI. Original graphics, world generation, and save identity are retained. No server, paid feature, or external dependency has been added.

## Findings and fixes

| Finding | V1.2 response |
| --- | --- |
| Waiting for resources alone made rapid expansion too easy. | Hall cost curve adjusted; eleven milestone charters require evidence of a functioning settlement and ultimately a developed realm. Earlier earned levels are preserved. |
| Decorative starter paths counted toward the first building achievement. | Count new functional buildings instead. Existing earned achievements remain earned. |
| Early economies produced unusually large passive food reserves without enough pressure to recruit workers thoughtfully. | Modestly lower base production and raise per-person food needs. Feed people before food-consuming crafting. Hunger reduces morale and output but is not lethal. |
| Trading could bypass advanced manufacturing at the start. | Introduce advanced trade as Hall levels and industry unlock. Maintain a purchase/sale spread. |
| Woodcraft research benefited unrelated activities; laborer output could diverge from reported character bonuses. | Separate the gathering bonus; account for skills, equipment, condition and relevant modifiers. |
| The shortest expedition awarded disproportionately fast character XP. | Base expedition XP on duration and difficulty; reward first clears and make progressing to tougher tasks worthwhile. Combat specialists receive modest practice XP while idle. |
| Little distinction between a repeated basic quest and learning a new one. | Three difficulties per destination, first-clear rewards, diverse-party bonus, injury mitigation by support roles, clearer preview, and a history of results. |
| Huge rosters and construction plans required repetitive tapping. | Repeat construction, search/filter, grouped recruitment, affordable grouped improvements, automatic assignment of available laborers, and party suggestion. |
| Treasure could accumulate with little management guidance. | Search, pagination, rarity identification, and confirmed selling; rare drops remain meaningful. |
| Broad simulations recalculated decorative structures too often. | Cache counts and workplace indexes; run production through staffed workplaces; adaptive offline timestep and autosave frequency. |
| Prior saves must remain playable. | Retain the previous schema version and storage identity; migrate missing fields and active expeditions. Save-local export remains important. |

## Test results
- All 11 charter gates were checked against actual prior-level building and profession unlocks. The first gate cannot be completed with decorative structures or unstaffed workplaces alone.
- Automated legitimate accelerated playthrough from a fresh camp, with ordinary recruitment, production, resource trading, building placement, upgrades and expedition actions, reached Hall 5 at 20 simulated minutes, Hall 10 at 84 minutes, Hall 20 at 396 minutes, and Hall 30 at 626 minutes. These are tuning observations, not required playing times or promises of progression speed. No extra resources were injected into this playthrough.
- Tested bulk purchase cost/affordability, housing limits, workplace assignment and non-displacement, food priority, trade restrictions, research effects, and achievement logic.
- Tested expedition difficulty unlocking, first/repeat clear XP, completion during offline elapsed time, treasure sale/equip, and save validation.
- Generated a real V1.1 save with an active expedition, loaded it into V1.2, and verified that the expedition completed normally.
- Synthetic large-save stress test: 50,016 total structures (predominantly roads with houses plus the starter settlement), 5,000 villagers, and 24 simulated hours processed in about 4.3 seconds in the desktop Node VM; finite nonnegative resources and valid state afterward. This is a simulation benchmark, not a phone or dense-rendering benchmark.
- Native canvas regression: all 34 building types across upgrade tiers and four seasons; all 26 profession sprites; three graphics quality modes; camera and atlas; dense rendering; key UI panel generation; saved graphics preferences independent of gameplay.
- All JavaScript files passed syntax checks. Full browser touch input and real iPhone performance require device playtesting. Maximum 100,000 structures is a design ceiling, not a guaranteed performance target. Late-game balance is not proven by the Hall 30 playthrough.

## Design decisions
Keep the idle experience approachable: a 24-hour offline credit remains, villagers are not permanently killed, and resources are not subject to newly imposed storage caps. The charters offer reasons to expand vertically and horizontally without introducing an artificial forced waiting timer or resetting existing progress. Actual endgame difficulty should be reviewed after longer player testing.

## Highest-value future improvements
1. District-level management and named settlements with individual production summaries as the empire expands.
2. Occasional optional world events and merchant requests, so there are interesting decisions besides upgrading and waiting.
3. A deeper expedition system: discoverable landmarks on the world map, party roles, branching encounters, boss milestones, and meaningful equipment synergies.
4. More late-game character specialization and unique equipment effects once the core economy is proven.
5. Real-device performance measurement and accessibility/usability polish (especially large rosters and dense cities).
