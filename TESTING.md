# v0.1 verification

- JavaScript syntax checked.
- Simulation exercised with deterministic ticks: initial resource producers, real terrain routing, combat on the route, entrance transition, the complete dungeon adventure, defeating the guardian, return to the surface, construction and hall upgrade, profession training, explicit quarry assignment and resource gathering, save export/restore, rejection of malformed role, offline duration and storage caps.
- Babylon.js 7.54.3 NullEngine: world and dungeon mesh creation and scene loop, finite transforms, upward terrain normals and tile picking via camera projection.
- Chromium UI tested at 1365 × 850, 390 × 844 and 852 × 393 using Babylon's NullEngine to exercise layout and controls. Tested loading, construction selection and cancel, people profile, orders, pause and export control.
- Inspected CPU-projected actual game geometry as a secondary non-GPU check; it is an approximation, not a screenshot of the final WebGL material rendering.

## Remaining limitations
The test host's software graphics driver crashed even when running a minimal Babylon cube. The real WebGL output and frame rate on physical phones/desktops could not be validated here. Thus this is an early prototype; the visual results and performance on your device need testing. If the graphics are slow, choose Low in the Ledger. No publication to GitHub was performed.
