# ALPHA 2.0 — Homepage Finalization, Shared Design System & Phase 2 Collections Architecture

## 1. Shared ALPHA 2.0 Design System (`Section 3`)

- **Design Tokens (`src/design-system/tokens.ts`, `src/index.css`):**
  - **Surfaces:** `#0D0F11` (`bgCanvas`), `#121518` (`bgSurface`), `#191C20` (`bgElevated`), `#161514` (`bgEditorialWarm`), `rgba(247, 243, 235, 0.10)` (`borderHairline`).
  - **Typography Hierarchy:**
    - `Instrument Serif` — Monumental campaign & editorial statements (`clamp(6.2rem, 11.4vw, 11.4rem)` Homepage opening, `clamp(3.1rem, 6.0vw, 6.1rem)` Collections hero, `clamp(3.5rem, 5.0vw, 5.2rem)` Product focus).
    - `General Sans` — Architectural UI, product names, readable body copy (`16.5px–18px`, `1.62` leading, `> 11:1` contrast).
    - `IBM Plex Mono` (`tabular-nums`) — Verified acoustic figures, SKUs, and physical dimensions.
- **Coherent Cross-Phase Navigation (`src/router/useAppRouter.ts`, `src/homepage/ui/HeaderBar.tsx`):**
  - Zero-dependency HTML5 History API router connecting `/` (Listening Room Homepage), `/collections` (Collections & Product Discovery), and `/products/:id` (Individual Product Destinations), with `#stop-0..4` deep-linking back into specific Listening Room chapters.

---

## 2. Phase 1 — Homepage Finalization (`Sections 1.1 – 1.5`)

1. **Four-Stage Non-Competing Opening & Assembly (`src/homepage/timeline/assemblyController.ts`, `OpeningSequence.tsx`):**
   - **GPU Warmup Gate (`ListeningRoomCanvas.tsx`):** Precompiles all PBR & custom GLSL shaders behind **Stage A (`Brand Introduction`)** and waits for 3 rendered WebGL frames before advancing.
   - **Clamped Real-Render Delta Accumulation:** Prevents main-thread spikes from ever skipping frames.
   - **Stage B (`Typography Exit`):** Dedicated `760ms` masked exit (`openingRetract: 0 -> 1`) completes 100% *before* `assemblyProgress` leaves `0.00`, unmounting `OpeningSequence` completely so the headline never floats over room construction.
   - **Stage C (`10-Stage Overlapping Room Construction`, `6.4s`):** Floor planks, charcoal mineral media wall, coursed Pietra Grey stone pier, Oiled Smoked Walnut & Kvadrat acoustic textile wall, dropped architectural ceiling coffer (`y = 2.98m`), mullioned West glazing & sheer linen drapery, furniture, and all 5 ALPHA instruments travel along collision-free authored trajectories with orientation control and contact settle.
   - **Stage D (`Final Reveal`):** Progressive practical + product-hierarchy lighting lock, ~32mm architectural camera reveal, and `SCROLL TO EXPLORE`.

---

## 3. Phase 2 — Collections & Product Discovery (`Sections 2.1 – 2.9`)

1. **Performance-First Real GLB Studio Portrait Pipeline (`Section 4`):**
   - `scripts/render-catalog-studio-portraits.mjs` renders **16 crisp WebP studio plates (`primary` + `alternate` angle, `30–74 KB` each)** directly from all **8 verified `.glb` models** using the shared `buildManufacturedProductScene` (`src/rendering/productHardwareMaterial.ts`) shader rig.
   - `/collections` mounts **zero WebGL contexts** during catalogue browsing (instant 60–120fps scrolling on Intel Iris Xe and mobile), while crossfading between two real 3D studio angles on hover/focus.
   - Navigating to `/products/:id` lazy-loads a **single-model** `StudioProductStage` (`2.63 KB` gzipped) for live 360° orbit and finish switching.
2. **Verified Eight-Product Baseline (`src/catalog/products.ts`):**
   - `ALPHA Monolith 01` (`$599`) · `ALPHA Reference Duo` (`$1,149`) · `ALPHA Arc Cinema Bar` (`$749`) · `ALPHA Terra Sub` (`$499`) · `ALPHA Nomad Pro` (`$229`) · `ALPHA Pulse Go` (`$129`) · `ALPHA Titan 800` (`$849`) · `ALPHA Magnetic Iso-Dock & Strap` (`$79`).
3. **Asymmetric Editorial Discovery Grid, Discreet Filters & Domain-Smart Comparison (`CollectionsPage.tsx`, `ComparisonSheet.tsx`):**
   - Varied 12-column architectural spans (`7+5`, `8+4` cinema panorama, `6+6`, `7+5`) instead of 8 uniform ecommerce cards.
   - Verified category tabs (`Home & Stereo`, `Cinema & Sub-Bass`, `Portable & High-SPL`, `Accessories`), operation/environment filters, verified finish swatches, price sort, and 1-click empty-state reset.
   - `ComparisonSheet` renders proportional physical scale envelopes from verified `dimensionsMm` and explicitly marks `Magnetic Iso-Dock & Strap` as a non-transducer isolation & charging plinth rather than inventing acoustic values.
