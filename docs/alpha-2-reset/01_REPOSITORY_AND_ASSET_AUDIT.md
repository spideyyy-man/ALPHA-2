# ALPHA 2.0 — Independent Product Reset
## Gate 1 / Phase 0: Repository, Product, Asset & Capability Audit

> **Date:** 2026-11-27  
> **Repository:** `D:\spideyy\Software Development\ALPHA-2`  
> **Active Independent Branch:** `alpha-2-independent-rebuild`  
> **Preserved Historical Branches:** `backup/alpha-2-v18-baseline` (`8f6dff0`), `alpha-2-hybrid-gallery` (`a12fbac`)  
> **Original Repository Status:** `D:\spideyy\Software Development\ALPHA` verified clean and 100% untouched on `phase4-hybrid-redesign` (`8f6dff0`)  
> **Legacy Isolation:** All prior `src/` and `tests/` files moved non-destructively to `_archive/v1-hybrid-shell/`. `tsconfig.json` compiles strictly `src/` only—zero legacy shell, HUD, spline, or station code is imported.

---

## 1. Verified 8-Product Catalog & Homepage Selection Audit

All product specifications, prices, SKUs, finishes, and compatibility relationships are extracted strictly from verified catalog records (zero invented specs):

| Role on Homepage | ID / SKU | Product Name | Category | Verified Price | Dimensions (mm) | Supported Finishes | Verified Compatibility |
|---|---|---|---|---:|---|---|---|
| **01 · Primary Focus** | `alpha-monolith-01` (`ALP-MNL-01`) | **ALPHA Monolith 01** | Premium Wireless | **$599** | `290 × 185 × 140` | `carbon`, `titanium`, `brass`, `vermilion` | `alpha-iso-dock` |
| **02 · Cinema Focus** | `alpha-arc-atmos` (`ALP-ARC-712`) | **ALPHA Arc Cinema Bar** | Soundbars (`7.1.2 Atmos`) | **$749** | `1120 × 68 × 105` | `carbon`, `titanium`, `brass` | `alpha-terra-sub` |
| **03 · Sub-Bass Focus** | `alpha-terra-sub` (`ALP-TRA-SUB`) | **ALPHA Terra Sub** | Subwoofers (`22 Hz`) | **$499** | `330 × 330 × 345` | `carbon`, `titanium` | `alpha-arc-atmos` |
| **04 · Living Focus** | `alpha-nomad-pro` (`ALP-NMD-PRO`) | **ALPHA Nomad Pro** | Outdoor & Waterproof (`IP67`) | **$229** | `215 × 88 × 88` | `olive`, `carbon`, `vermilion`, `titanium` | `alpha-iso-dock` |
| **05 · Accessory Focus** | `alpha-iso-dock` (`ALP-ACC-DCK`) | **ALPHA Magnetic Iso-Dock & Strap** | Accessories (`45W CNC`) | **$79** | `160 × 160 × 18` | `titanium`, `carbon`, `olive` | Fits Monolith 01, Nomad Pro, Pulse Go |
| *Closing Discovery* | `alpha-studio-duo` (`ALP-STD-DUO`) | **ALPHA Reference Duo** | Home Audio Systems | **$1,149** | `2 × (290 × 185 × 140)` | `brass`, `carbon`, `titanium` | `alpha-iso-dock` |
| *Closing Discovery* | `alpha-titan-800` (`ALP-TTN-800`) | **ALPHA Titan 800** | Party Speakers (`800W`) | **$849** | `740 × 340 × 345` | `carbon`, `vermilion`, `titanium` | — |
| *Closing Discovery* | `alpha-pulse-mini` (`ALP-PLS-MN`) | **ALPHA Pulse Go** | Portable Bluetooth | **$129** | `155 × 72 × 72` | `vermilion`, `carbon`, `titanium`, `olive` | `alpha-iso-dock` |

**Interior Design Plausibility Check:**  
The 5-product residential configuration is 100% acoustically and architecturally authentic:
- `Arc Cinema Bar` (`1120mm` wide) centers below the recessed architectural media wall on a `2.8m` smoked-walnut console, wirelessly linked (`5.8 GHz`) to `Terra Sub` grounded on the honed stone floor beside the console.
- `Monolith 01` anchors the room's architectural hearth/reading alcove on a dedicated dark stone plinth as the room-filling wireless music reference (`AirPlay 2` / `Wi-Fi 6`).
- `Nomad Pro` rests casually on the low travertine coffee table ready to carry onto the terrace.
- `Magnetic Iso-Dock & Strap` sits on the walnut side table beside the sofa arm—ready for drop-and-charge pairing with `Nomad Pro` or `Monolith 01`.

---

## 2. 3D GLB Asset Quality Assessment & Missing Asset Report

### 2.1 Existing `public/models/` Audit (11 Files)

| File | Size | Raw glTF Bounds (`W × H × D`) | Quality Assessment for Photorealistic Room | Verdict |
|---|---:|---|---|---|
| `monolith_01.glb` | `403 KB` | `1.67 × 2.23 × 0.98` | Crisp CNC bevels, boolean-cut driver pockets, copper dome, brass phase plug, rear heatsink fins & binding posts. | **Reuse (Calibrate real residential scale)** |
| `arc_cinema_bar.glb` | `238 KB` | `3.25 × 0.47 × 0.65` | Clean horizontal chassis, woven fascia, 3 recessed drivers, top Atmos ports, champagne rail. | **Reuse (Calibrate real residential scale)** |
| `terra_sub.glb` | `115 KB` | `1.50 × 1.58 × 1.48` | Dense beveled cube, deep 10" surround & dustcap, laminar port, 4 brass isolation cones. | **Reuse (Calibrate real residential scale)** |
| `nomad_pro.glb` | `227 KB` | `1.72 × 0.90 × 0.79` | Anodized capsule, rubberized bumpers, dual front drivers, machined carry handle. | **Reuse (Calibrate real residential scale)** |
| `iso_dock.glb` | `107 KB` | `1.32 × 0.56 × 1.32` | Good CNC aluminum puck, magnetic ring & 3 pogo pins, **but `dock_strap` is a vertical torus sticking straight up out of the puck**, which looks unnatural on a residential side table. | **Refine Strap Pose in Scene / Blender Room Set** (lay strap naturally beside puck; never alter product specs) |
| `lounge_chair.glb` | `75 KB` | `0.88 × 0.92 × 0.84` | Molded walnut shell, chamfered bouclé cushions, splayed blackened-steel legs. | **Reuse as Secondary Accent Lounge Chair** |
| `planter_urn.glb` | `71 KB` | `0.66 × 1.18 × 0.66` | Fluted travertine vessel with botanical fronds. | **Reuse Sparingly as Corner Architectural Vessel** |
| `basalt_cluster.glb` | `127 KB` | Coastal rock prop | Outdoor geological prop—irrelevant to residential interior. | **Exclude** |
| `reference_duo.glb`, `titan_800.glb`, `pulse_go.glb` | `107–223 KB` | Verified speaker GLBs | Not placed in the 5-product room; reserved for lightweight closing discovery & future routes. | **Defer GLB load (Zero initial homepage cost)** |

> **Critical Scale Finding:** Existing `.glb` models were authored at ~`2.8×–6×` real-world meter scale for giant showroom stages (e.g., `monolith_01.glb` is `2.23` units tall vs real `290mm`). Inside a realistic residential room (`ceiling = 3.25m`, `sofa seat = 0.41m`, `console height = 0.52m`), we apply proportional residential calibration scales (`RESIDENTIAL_MODEL_SCALE`) so every product looks **physically believable next to real furniture** while remaining substantial and readable, and smoothly bring the camera in close (`0.85m–1.85m` macro portrait lens) during each product's focus chapter!

### 2.2 Missing Residential Assets (To Be Authored via Local Blender 5.3.0 CLI)

Raw Three.js primitives (`boxGeometry`) cannot achieve architectural interior photography quality for soft upholstery and joinery. Using verified local **Blender 5.3.0 (`blender --background --python`)**, we will generate dedicated, UV-unwrapped, beveled residential furniture `.glb` assets under `public/models/room/`:
1. **`residential_sofa.glb`** — Low-profile 3-seat architectural bouclé sectional sofa (`2.68m × 0.74m × 1.02m`) with Subdivision-sculpted plush seat cushions, relaxed back cushions, lumbar throw pillows, and recessed shadow plinth.
2. **`residential_console.glb`** — Custom `2.85m` smoked-walnut & honed dark stone media credenza with milled fluted timber doors, recessed shadow reveal, and matte bronze legs.
3. **`residential_tables.glb`** — Monolithic honed dark travertine & smoked-oak coffee table (`1.38m × 0.33m × 0.82m`), sculptural stone hearth plinth for `Monolith 01`, sofa-side end table for `Iso-Dock`, and curated hardback architectural art monographs.
4. **`residential_lighting_decor.glb`** — Davide Groppi / Flos-inspired minimalist blackened-brass arc/stem floor lamp, recessed ceiling architectural downlight bezels, and framed minimalist acoustic bas-relief artwork.

---

## 3. Texture, Font, Audio & Commerce Resource Inventory

- **PBR & HDRI (`public/textures/`, `public/hdri/`):**
  - `studio_small_09_1k.hdr` (`1.54 MB` CC0 1K HDRI for realistic metallic specular rolloff).
  - CC0 1K WebP PBR sets: `walnut/` (`color`, `normal`, `roughness`), `stone/` (`color`, `normal`, `roughness`), `granite/` (`color`, `normal`, `roughness`), `fabric/` (`color`, `normal`, `roughness`).
- **Self-Hosted Typography (`@fontsource`):**
  - `Instrument Serif` (400 & 400 italic — expressive editorial display & campaign voice).
  - `Space Grotesk` (500–700 — geometric industrial precision).
  - `Plus Jakarta Sans` (400–700 — crisp UI & specification readability).
  - `IBM Plex Mono` (400–500 — tabular engineering telemetry & pricing).
- **Audio Capabilities:**
  - Native Web Audio API (`AudioContext`, `BiquadFilterNode`, filtered noise bursts, damped sine/triangle physical resonators, stereo panning). We will build a clean, standalone **`InstallationSoundEngine`** (`src/audio/installationSound.ts`) exclusively for the 6 physical installation sound categories—muted by default, zero external MP3 bloat, zero copyrighted audio.
- **Commerce Logic (Extracted Cleanly from `_archive/v3-commerce` & Types):**
  - Independent `src/commerce/commerceStore.ts` supporting **Residence Bag (`addItem`, `updateQuantity`, `removeItem`, `clearBag`, subtotal calculation, demonstration checkout confirmation)**, **Saved / Wishlist**, and **Technical Specification Sheet**.

---

## 4. Hardware Performance Target & Clean Architecture Plan

- **Primary Target:** Windows 11 · Intel Core i5-1135G7 · Intel Iris Xe (`0x00009A49`, Direct3D11).
- **Rendering Discipline:**
  - Constant active light count (`1` warm key directional/spot + `1` cool window dusk directional + `3` warm 2700K architectural interior point/fill lights = **0 shader recompilations** during assembly or scroll!).
  - Load **only** the 5 room product GLBs + lightweight room furniture GLBs (`< 1.8 MB` total geometry, `< 65k` triangles total, `< 110` draw calls). Do **not** load `reference_duo.glb`, `titan_800.glb`, or `pulse_go.glb` on the homepage.
  - Adaptive quality controller (`high` / `medium` / `low`) with `DPR = 1.0` default on integrated GPUs, targeted contact shadow planes (`BlobShadow` / soft shadow map on `high`), and full `prefers-reduced-motion` + non-3D editorial fallback.
- **Independent Module Architecture (`src/`):**
  1. `src/catalog/products.ts` — Clean, verified 8-product catalog, finishes, and residential placement metadata.
  2. `src/commerce/useCommerce.ts` — Pure cart, quantity, demo checkout, and saved-product state hook.
  3. `src/audio/installationSound.ts` — Deterministic 6-category physical assembly Web Audio synthesizer.
  4. `src/rendering/quality.ts` & `src/rendering/materials.ts` — Adaptive GPU tiering & calibrated architectural PBR material factory.
  5. `src/homepage/timeline/assemblyState.ts` — Single mutable 60fps source of truth for Opening Typography → 4-Stage Parallel Assembly → Continuous Scroll Camera Journey → Product Inspection.
  6. `src/homepage/scene/ListeningRoomArchitecture.tsx` — Stage A architectural shell (smoked oak floor, dark limewash walls, stone hearth, fluted walnut acoustic wall, coffered ceiling with 2700K indirect coves, tall dusk window overlooking serene twilight horizon).
  7. `src/homepage/scene/ListeningRoomFurniture.tsx` — Stage B Blender-authored residential furniture & decor installation.
  8. `src/homepage/scene/InstalledProductActor.tsx` — Stage C/D & Phase 8 real ALPHA `.glb` product actors with trajectory installation, live finish switching, and Left-side pointer/touch 360° inspection.
  9. `src/homepage/scene/ListeningRoomLighting.tsx` & `RoomCameraDirector.tsx` — Layered Davide Groppi / B&O lighting & authored 5-product scroll camera spline.
  10. `src/homepage/ui/` — `OpeningTypography.tsx`, `TopBar.tsx`, `ScrollInvitation.tsx`, `ProductFocusSheet.tsx` (Right-side editorial configurator & purchase panel), `ClosingDiscovery.tsx`, `BagDrawer.tsx`, and `StaticEditorialFallback.tsx`.
