# ALPHA 2.0 — Independent Architecture, Repository Isolation & Shared Asset Manifest

> **Repository:** `D:\spideyy\Software Development\ALPHA-2`  
> **Active Branch:** `alpha-2-independent-rebuild`  
> **Protected Historical References:** `backup/alpha-2-v18-baseline` (`8f6dff0`), `alpha-2-hybrid-gallery` (`a12fbac`)  
> **Untouched Original Repository:** `D:\spideyy\Software Development\ALPHA` (`phase4-hybrid-redesign` @ `8f6dff0`)

---

## 1. Non-Inheritance Verification

The independent ALPHA 2.0 Homepage (`src/`) shares **zero** application components, stores, HUD layouts, splines, or environments with ALPHA V18 or `alpha-2-hybrid-gallery`:

- **Archived Without Deletion:** All prior `src/` and `tests/` code was preserved in `_archive/v1-hybrid-shell/`.
- **Compiler Boundary:** `tsconfig.json` compiles `["src"]` exclusively (`0` imports from `_archive/`).
- **Eliminated Legacy Patterns:** No `SilenceTunnel`, no `MonolithHall`, no 5-act `journey.ts`, no station-based navigation, no museum pedestal arcs, no terminal blinking cursor, and no sci-fi neon HUD.

---

## 2. Clean Independent Module Structure (`src/`)

| Module Path | Responsibility |
|---|---|
| `src/catalog/products.ts` | Verified 8-product ALPHA catalog, 5 anodized finish swatches, and calibrated 5-product residential room spatial & camera manifest. |
| `src/commerce/useCommerce.ts` | Independent `alpha2.residenceBag.v1` acquisition state (line items, finish validation, quantity controls, saved items, and demonstration reservation receipt). |
| `src/audio/installationSound.ts` | Standalone Web Audio procedural foley synthesizer covering all 6 installation sound categories (muted by default, compressor-limited, zero copyrighted audio). |
| `src/rendering/quality.ts` | Hardware-aware GPU quality tiering (`low`, `medium`, `high`), `prefers-reduced-motion` detection, and graceful non-WebGL 2D fallback detection. |
| `src/rendering/roomTextures.ts` | Calibrated PBR texture loader (`walnut`, `stone`, `fabric`) + procedural wide-plank smoked oak, hand-loomed wool rug weave, twilight architectural horizon, and radial contact shadow maps with deterministic disposal. |
| `src/homepage/timeline/assemblyController.ts` | Lock-free 60fps mutable timeline + `useSyncExternalStore` UI snapshot driving Phase 2 character-by-character *"HEAR THE UNSEEN."*, Phase 4 4-stage parallel assembly, Phase 7 continuous scroll journey, and Phase 8 360° turntable + zoom inspection. |
| `src/homepage/scene/ListeningRoomArchitecture.tsx` | Stage A architectural shell (`7.6m × 3.25m × 7.2m`): smoked-oak plank floor, charcoal Venetian plaster walls, honed Belgian bluestone hearth & plinth, fluted smoked-walnut acoustic wall (`InstancedMesh`), tall West dusk window, and 2700K indirect ceiling coves. |
| `src/homepage/scene/ListeningRoomFurniture.tsx` | Stage B custom Blender 5.3 residential furniture installation (`residential_sofa.glb`, `residential_console.glb`, `residential_coffee_table.glb`, `residential_side_table.glb`, `residential_floor_lamp.glb`, `lounge_chair.glb`, `planter_urn.glb`). |
| `src/homepage/scene/InstalledProductActor.tsx` | Stage C & Phase 8 real `.glb` ALPHA product actors with curved installation trajectories, grounded contact shadows, live finish material switching, and 360° turntable inspection. |
| `src/homepage/scene/ListeningRoomLighting.tsx` | Constant 5-light architectural lighting rig (zero mount/unmount shader recompilations) + 1K studio HDRI specular environment. |
| `src/homepage/scene/RoomCameraDirector.tsx` | Authored piecewise-smoothstep scroll camera path with responsive Left-3D / Right-Editorial framing on desktop and Upper-3D / Lower-Editorial framing on mobile. |
| `src/homepage/ui/*` | `HeaderBar.tsx`, `OpeningSequence.tsx`, `ScrollInvitationOverlay.tsx`, `ProductFocusEditorial.tsx`, `HomepageClosing.tsx`, `ResidenceBagDrawer.tsx`, `ModalsAndSheets.tsx`, and `EditorialFallbackView.tsx`. |

---

## 3. Shared & Custom Generated Asset Inventory

### 3.1 Reused Authentic ALPHA Speaker & Accent GLBs (`public/models/`)
- `monolith_01.glb` (`403 KB`) — Stop 01 (`ALPHA Monolith 01`)
- `arc_cinema_bar.glb` (`238 KB`) — Stop 02 (`ALPHA Arc Cinema Bar`)
- `terra_sub.glb` (`115 KB`) — Stop 03 (`ALPHA Terra Sub`)
- `nomad_pro.glb` (`227 KB`) — Stop 04 (`ALPHA Nomad Pro`)
- `lounge_chair.glb` (`75 KB`) — Accent walnut lounge chair
- `planter_urn.glb` (`71 KB`) — Corner travertine vessel

### 3.2 Newly Authored Blender 5.3 Residential Room GLBs (`public/models/room/`)
Generated reproducibly via `scripts/blender/generate_residential_room_assets.py`:
- `residential_sofa.glb` (`138 KB`) — Low-slung 3-seat architectural bouclé sofa
- `residential_console.glb` (`213 KB`) — `2.72m` fluted smoked-walnut & bluestone credenza
- `residential_coffee_table.glb` (`59 KB`) — Travertine & smoked-oak lounge table + architectural monographs
- `residential_side_table.glb` (`70 KB`) — Turned smoked-walnut & bronze sofa-side pedestal table
- `residential_floor_lamp.glb` (`59 KB`) — Blackened-brass cantilever reading lamp
- `iso_dock_residential.glb` (`108 KB`) — Stop 05 (`ALPHA Magnetic Iso-Dock & Strap` with gravity-true coiled table strap)

### 3.3 Shared CC0 PBR Textures, HDRI & Self-Hosted Fonts
- `public/hdri/studio_small_09_1k.hdr` (`1.54 MB`, CC0 Poly Haven)
- `public/textures/{walnut,stone,fabric}/{color,normal,roughness}.webp` (1K WebP CC0 PBR sets)
- Self-hosted typography: `Instrument Serif` (`@fontsource/instrument-serif`), `General Sans` (`public/fonts/general-sans/*.woff2`), and `IBM Plex Mono` (`@fontsource/ibm-plex-mono`)
