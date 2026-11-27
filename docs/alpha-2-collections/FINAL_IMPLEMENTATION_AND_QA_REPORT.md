# ALPHA 2.0 — COLLECTIONS: THE HYBRID ARCHITECTURAL GALLERY
## Final Implementation, Verification & Performance Report

> **Date:** 2026-11-27  
> **Workspace Repository:** `D:\spideyy\Software Development\ALPHA-2` (cloned cleanly from `D:\spideyy\Software Development\ALPHA` with full Git history preserved; `ALPHA` left 100% untouched)  
> **Protected Safety Reference:** `backup/alpha-2-v18-baseline` (`8f6dff0`)  
> **Active Branch:** `alpha-2-hybrid-gallery`  
> **Verified Hardware:** Windows 11 · Intel Core i5-1135G7 · Intel Iris Xe Graphics (`0x00009A49`, Direct3D11)

---

## 1. Historical Forensics — What Was Recovered, Rebuilt, Reused & Optimized

### 1.1 Recovered From Git History (`2dfe8ed` → `8f6dff0`)
- **Spatial Multi-Product Discovery (`2dfe8ed` / `08c6276`):** Preserved the core principle that five products occupy physical space simultaneously on desktop, with the selected hero product dominant in the central architectural zone and two recognizable neighbors flanking each side.
- **5-Act Narrative Journey & Quaternion Camera Spine (`ed80715` / `1ead74c`):** Preserved seamless integration with Flagship, the 4 Persona Worlds, Bespoke Studio, Collection Directory, Spec/Compare modals, and 2D Schematic fallback.
- **Intel Iris Xe Constant-Light Discipline (`f06f8c2` / `5863479`):** Preserved constant scene light counts (`1 spotLight + 3 pointLights` in `StationLightRig.tsx`) so scrolling and product switching never trigger synchronous D3D11 HLSL shader recompilations.

### 1.2 Rebuilt From the Ground Up for ALPHA 2.0
- **The Hybrid Architectural Gallery (`src/components/world/gallery/GalleryArchitecture.tsx`):**
  - Replaced the pitch-black void and thin neon-striped columns with a coherent monumental pavilion uniting **Monolithic Architecture** (16 sculpted warm cast-concrete piers, radial coffered ceiling beams, outer sunlit limestone courtyard colonnade), **Material Architecture** (honed dark travertine floor with brushed champagne-bronze datum lines, 8 recessed fluted quarter-sawn smoked-walnut Helmholtz alcoves, low-iron smoked-glass sightline portals), and **Architectural Light** (zenithal daylight oculus with 24 angled brushed-titanium louvers and warm clerestory stone wash) in ~17 instanced GPU draw calls (`frustumCulled={false}`).
  - Added **3 Architectural Detail Discovery nodes** (`Zenithal Daylight Oculus`, `Helmholtz Fluted Timber Bays`, `Decoupled Stone & Brass Datum`) surfacing restrained acoustic architecture notes on hover.
- **8 Bespoke Form-Appropriate Display Structures (`src/components/world/gallery/ProductDisplayStand.tsx`):**
  - Eliminated repetitive identical floating circular cylinders across the catalog. Every product stands grounded on a custom architectural display structure matched to its physical geometry:
    1. `ALPHA Monolith 01` ($599) — Stepped Travertine & Recessed Bronze Monolith Plinth
    2. `ALPHA Nomad Pro` ($229) — Cantilevered Split-Basalt & Smoked Walnut Field Ledge
    3. `ALPHA Pulse Go` ($129) — Slender Brushed Titanium & Walnut Atelier Column
    4. `ALPHA Titan 800` ($849) — Low Floor-Integrated Honed Stone Acoustic Stage
    5. `ALPHA Arc Cinema Bar` ($749) — Wide Smoked-Walnut & Anodized Aluminum Console Bench
    6. `ALPHA Terra Sub` ($499) — Low Seismic Cast-Concrete & Brass Mass Block
    7. `ALPHA Reference Duo` ($1,149) — Dual-Span Smoked Timber & Steel Listening Table
    8. `ALPHA Magnetic Iso-Dock & Strap` ($79) — Smoked-Glass Collar & Limestone Vitrine Table
- **Unified GLB Hardware & Axial Sub-Mesh Cutaway Renderer (`src/components/world/gallery/GalleryProductModel.tsx`):**
  - Fixed V18's inspection model swap regression (where entering 360° inspection replaced real `.glb` hardware with generic procedural `TransducerModel` boxes). Both gallery browsing and 360° inspection now render the **exact Blender 5.3 `.glb` industrial hardware** with live finish switching, true neighbor hue preservation (fixing the muddy `0.34×` color darkening), per-product `ProductGlbErrorBoundary` resilience, and **smooth axial sub-mesh cutaway disassembly** across all 8 models.
- **The ALPHA Ripple (`src/components/world/gallery/AlphaRippleSurface.tsx`):**
  - Selection-triggered single-pass GLSL harmonic wave propagating radially from the selected product across the honed travertine floor and decaying cleanly into stillness (never a continuous visualizer gimmick).
- **Product-Specific 3-Point Lighting System (`src/data/galleryLighting.ts` & `StationLightRig.tsx`):**
  - 8 calibrated lighting signatures adapting key elevation, lateral grazing angle, fill color temperature, and rim separation to each product's form and material.
- **Integrated Architectural Editorial Band & Controls (`ExhibitionOverlay.tsx` & `ProductFocusPanel.tsx`):**
  - Replaced the jumping `.glass-panel` e-commerce card with a composed 3-column architectural footer band placed strictly in the lower negative-space zone (zero overlap with any of the 5 products), complete with `01 / 08` collection indicator, 3D neighbor hover whisper pill, gallery-level keyboard navigation (`←`, `→`, `Enter`, `Escape`), bounded 360° wheel/pinch/button zoom (`0.72×–1.32×`), and stabilized pointer-exit auto-return.

### 1.3 Reused & Optimized
- **Reused:** Verified 8-product `ALPHA_PRODUCTS` catalog, 11 Blender 5.3 `.glb` assets, CC0 1K Poly Haven `.hdr` studio environment & WebP PBR texture sets (`stone`, `walnut`, `granite`, `fabric`), self-hosted `@fontsource` fonts (`Space Grotesk`, `Instrument Serif`, `Plus Jakarta Sans`, `IBM Plex Mono`), Lenis + GSAP ScrollTrigger spine, and Web Audio tactile feedback.
- **Optimized:**
  - Split `PersonaWorlds`, `Exhibition`, and `Atelier` via `React.lazy()`, cutting the entry JS bundle from **`1,999 kB` (`580.9 kB` gzip)** down to **`805.6 kB` (`256.8 kB` gzip)** (`-55.8%` entry bundle size) and eliminating Vite's `>1500 kB` chunk warning.
  - Preloaded `/models/monolith_01.glb` for immediate hero legibility while hydrating secondary catalog GLBs progressively.
  - Fixed `journey.ts` `progressForExhibit(7)` boundary collision (`0.822` vs `0.84` Studio boundary) and Three.js `colorWrite={false}` raycast hit volumes.

---

## 2. Production Performance Measurements (Intel Iris Xe Direct3D11)

Measured via `scripts/perf-collections-alpha2.mjs` on real hardware (`ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x00009A49) Direct3D11)`, Quality Tier: `medium`, `DPR = 1.0`, `1440×900` headed Chromium against `vite preview`):

| Metric | V18 Production Baseline | ALPHA 2.0 Production (`vite preview`) | Improvement |
|---|---|---|---|
| **Entry JS Bundle (Gzip)** | `571.0 kB` (`1,960 kB` raw) | **`256.8 kB` (`805.6 kB` raw)** | **`-55.0%` smaller initial JS** |
| **Initial Load Time** | `6,893 ms` | **`4,149 ms`** | **`-39.8%` faster load** |
| **Median Frame Time (`p50`)** | `16.7 ms` (`60 FPS`) | **`16.7 ms` (`59.9 FPS`)** | **Locked `60 FPS` median** |
| **95th Percentile Frame Time (`p95`)** | `50.1 ms` | **`33.3 ms`** | **`-33.5%` tighter frame pacing** |
| **Gallery Active Transitioning FPS** | `37–60 FPS` | **`56 FPS` (`160` calls, `48.1k` tris)** | **Smooth 5-product + full architecture** |
| **360° Cutaway Inspection FPS** | — | **`60 FPS` (`88` calls, `30.3k` tris)** | **Locked `60 FPS` orbit & disassembly** |
| **Long Tasks (`>50 ms`)** | — | **`3`** | **Minimal main-thread contention** |
| **Final JS Heap Memory** | `57 MB` | **`41 MB`** | **`-28.1%` lower heap usage** |
| **Console / Runtime Errors** | `0` | **`0`** | **100% clean** |

---

## 3. Browser Validation Matrix (All 20 Required Scenarios)

Executed against live headed GPU Chromium (`tests/alpha-2-collections.spec.ts` + `tests/alpha-world.spec.ts`):

- [x] **01–02:** Initial gallery load & 5-product desktop composition (`Monolith 01` hero + 4 bespoke-stand neighbors)
- [x] **03–04:** Leftmost (`Reference Duo`) & rightmost (`Pulse Go` / `Iso-Dock`) selection & framing
- [x] **05–06:** Repeated next/prev wrap-around & rapid product switching without state corruption
- [x] **07–08:** Direct 3D WebGL canvas click & hover on both product & bespoke stand (`colorWrite={false}` hit volume + hover whisper pill)
- [x] **09:** 360° inspection drag rotation, bounded wheel/pinch/`+`/`−` zoom (`0.72×–1.32×`), axial GLB cutaway, and live finish switching
- [x] **10–11:** Configurable desktop pointer-exit auto-return (`Returning to Collection…`) & immediate cancellation on pointer re-entry
- [x] **12:** Mobile (`390×844`) touch inspection & explicit `Back to Collection` return control
- [x] **13:** Full keyboard navigation (`ArrowLeft`, `ArrowRight`, `Enter` to inspect, `Escape` to exit & restore exact product)
- [x] **14 & 20:** Forward & reverse scroll responsiveness across acts without scroll deadlocks
- [x] **15:** Responsive Desktop (`1440×900`, 5 products), Tablet (`900×1100`, 3 products), and Mobile (`390×844`, hero-prioritized) compositions
- [x] **16:** `prefers-reduced-motion: reduce` compliance (calm instant transitions, ripple suppressed, full access preserved)
- [x] **17:** Graceful per-product `.glb` network failure boundary (`ProductGlbErrorBoundary` fallback silhouette keeps gallery & 7 neighbors live)
- [x] **18–19:** Sustained multi-cycle performance (`53.1 FPS` average, `41 MB` heap) & `0` console/page errors
