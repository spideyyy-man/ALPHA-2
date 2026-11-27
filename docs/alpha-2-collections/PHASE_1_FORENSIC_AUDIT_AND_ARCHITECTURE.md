# ALPHA 2.0 — COLLECTIONS: THE HYBRID ARCHITECTURAL GALLERY
## Phase 1 Forensic Investigation, Historical Recovery & Implementation Architecture

> **Workspace Repository:** `D:\spideyy\Software Development\ALPHA-2` (cloned cleanly from `D:\spideyy\Software Development\ALPHA` with full Git history preserved; `origin` removed so `ALPHA` remains 100% untouched)  
> **Protected Safety Reference:** `backup/alpha-2-v18-baseline` (`8f6dff0`)  
> **Active Implementation Branch:** `alpha-2-hybrid-gallery`  
> **Primary Hardware Target:** Windows 11 · Intel Core i5-1135G7 · Intel Iris Xe Integrated Graphics (`D3D11`)

---

## 1. Git History Forensics & Original Concept Recovery

### 1.1 Historical Commit Audit (`2dfe8ed` → `8f6dff0`)

| Commit / Era | What Worked (Preserve / Recover) | Technical & Creative Defects Identified |
|---|---|---|
| **`2dfe8ed` → `5e9d1bd`** (*Early Sound Plaza*) | Original spatial product discovery concept: multiple products visible simultaneously in physical depth, selected product centered, dynamic spotlight + front fill tracking active product, click-to-inspect interaction. | Uniform circular ring of 8 identical cylinders; rear pedestals cluttered background behind the hero speaker; procedural box-and-torus proxies (`SpeakerLite`). |
| **`1ead74c`** (*5-Act Master Spine*) | Clean 5-act journey (`Intro → Flagship → Worlds → Collection → Studio`), continuous distance-weighted lighting hierarchy, verified 8-item `ALPHA_PRODUCTS` catalog, unified GSAP + Lenis scroll engine. | Heavy `.glass-panel` e-commerce card pasted over the 3D canvas, jumping left-to-right on every odd/even product index (`currentExhibit % 2`). |
| **`7d75232` → `f06f8c2`** (*V17 Assets & Iris Xe Optimization*) | Solved Intel Iris Xe 30s shader-compile freeze via constant-count `StationLightRig` (`1 spot + 3 point`), GPU-aware `quality.ts` (`high` / `medium` / `low`), sticky lazy station mounting, self-hosted `@fontsource` typography, and 11 precision Blender 5.3 `.glb` models. | Hardcoded static exhibition spotlight broke Exhibits 1–7 lighting; removed product index indicator completely (`ca06bfb`). |
| **`5863479` → `8f6dff0`** (*V18 Rotunda Recovery*) | Restored 360° dynamic `StationLightRig` tracking, boolean-cut driver pockets in Blender 5.3 `.glb` models, `PRODUCT_BOUNDS` table, desktop 5-product & mobile 3-product counts, and desktop pointer-exit auto-return. | **Six Remaining Architectural & UX Gaps vs. ALPHA 2.0 Brief:**<br>1. **Identical circular pedestals:** All 8 products still sit on identical dark `<cylinderGeometry>` pedestals with glowing emissive rings.<br>2. **Dark void arena:** Thin dark fins (`#1a1e28`) in pitch-black `#080b11` fog with `toneMapped={false}` neon strips—lacks monumental stone/concrete mass, walnut/smoked-glass material hierarchy, and natural clerestory daylight.<br>3. **Inspection model regression:** Entering 360° inspection (`isFocused`) swaps authentic `.glb` models (`SpeakerLite`) for generic procedural `TransducerModel` boxes (`Reference Duo` stereo pair & `Iso-Dock` puck lose their real geometry!).<br>4. **Muddy neighbor darkening:** `SpeakerLite` multiplies `mat.color` by `0.34`, turning titanium, walnut, and olive finishes into muddy dark grey.<br>5. **Missing interactions:** No bounded zoom in 360° inspection, no gallery-level `ArrowLeft`/`ArrowRight`/`Enter` keyboard navigation, no neighbor hover info preview, no **ALPHA Ripple**, and no **Architectural Detail Discovery**.<br>6. **Pasted card UI:** `ExhibitionOverlay` still uses a heavy alternating frosted box rather than calm, integrated editorial typography. |

---

## 2. Verified Product Model Audit & Actual Bounding Boxes

All 8 official catalog products exist as precision-modeled Blender 5.3 `.glb` assets (`109 KB – 413 KB` each, boolean-recessed acoustic driver pockets, named sub-meshes):

| Index | Product | SKU | Price | GLB Asset | File Size | Raw 3D Bounds (`W × H × D` m) | Bespoke Display Treatment |
|---:|---|---|---:|---|---:|---|---|
| `01` | **ALPHA Monolith 01** | `ALP-MNL-01` | `$599` | `monolith_01.glb` | `403 KB` | `1.62 × 2.23 × 0.96` | **Stepped Travertine Monolith Plinth** with recessed bronze shadow gap |
| `02` | **ALPHA Nomad Pro** | `ALP-NMD-PRO` | `$229` | `nomad_pro.glb` | `227 KB` | `1.72 × 0.90 × 0.79` | **Cantilevered Basalt & Smoked Walnut Field Ledge** with titanium cradle |
| `03` | **ALPHA Pulse Go** | `ALP-PLS-MN` | `$129` | `pulse_go.glb` | `107 KB` | `1.18 × 1.17 × 0.56` | **Slender Brushed Titanium & Walnut Atelier Column** (elevated eye-level tray) |
| `04` | **ALPHA Titan 800** | `ALP-TTN-800` | `$849` | `titan_800.glb` | `223 KB` | `1.42 × 2.44 × 1.02` | **Low Floor-Integrated Honed Stone Acoustic Stage** (suits tall 740mm tower) |
| `05` | **ALPHA Arc Cinema Bar** | `ALP-ARC-712` | `$749` | `arc_cinema_bar.glb` | `238 KB` | `3.25 × 0.48 × 0.65` | **Wide Architectural Walnut & Anodized Aluminum Console Bench** |
| `06` | **ALPHA Terra Sub** | `ALP-TRA-SUB` | `$499` | `terra_sub.glb` | `115 KB` | `1.50 × 1.58 × 1.48` | **Low Seismic Warm-Concrete Mass Block** with Sorbothane/brass pads |
| `07` | **ALPHA Reference Duo** | `ALP-STD-DUO` | `$1,149` | `reference_duo.glb` (×2) | `149 KB` | `2.32 × 1.45 × 0.78` | **Dual-Span Smoked Timber & Brushed Steel Stereo Listening Stand** (`h = 0.72m`) |
| `08` | **ALPHA Magnetic Iso-Dock & Strap** | `ALP-ACC-DCK` | `$79` | `iso_dock.glb` | `107 KB` | `1.32 × 0.56 × 1.32` | **Smoked-Glass Collar & Honed Limestone Gallery Vitrine Table** (`h = 0.92m`, `0.62×` true accessory scale) |

---

## 3. Modular Implementation Architecture

To keep responsibilities clean while preserving ALPHA's unified WebGL canvas, Lenis + GSAP scroll timeline, and Intel Iris Xe constant-light budget:

1. **`src/components/world/gallery/GalleryArchitecture.tsx`** (*ArchitecturalStructure & GalleryEnvironment*):
   - Continuous Hybrid Architectural Gallery at `EXHIBITION_CENTER = [0, 0, -52]`.
   - Honed travertine/limestone slab floor (`r = 18.8m`) with instanced brushed-bronze expansion joints, monumental sculpted warm-concrete structural piers & deep wall niches (`InstancedMesh`), recessed fluted smoked-walnut acoustic wall bays, low-iron smoked-glass portal partitions, overhead coffered clerestory daylight oculus & acoustic louver array, and outer courtyard depth colonnade (`r = 21.6m`) establishing foreground/midground/background sightlines.
   - Includes **3 Architectural Detail Discovery nodes** (Clerestory Daylight Louvers, Fluted Walnut Helmholtz Bay, Decoupled Travertine Datum Floor) with subtle hover craft notes.
2. **`src/components/world/gallery/AlphaRippleSurface.tsx`** (*The ALPHA Ripple*):
   - Single-draw-call custom GLSL acoustic wave shader integrated flush with the central exhibition zone.
   - Triggered strictly on discrete product selection (`rippleTriggerRef`), propagating a damped harmonic ring of warm daylight/champagne specular reflection across the stone floor and fading cleanly to stillness.
3. **`src/components/world/gallery/ProductDisplayStand.tsx`** (*ProductDisplaySystem*):
   - Renders the **8 distinct, form-appropriate architectural display structures** listed above—grounded with subtle contact AO shadows, zero floating cylinders, zero neon rings.
4. **`src/components/world/gallery/GalleryProductModel.tsx`** (*ProductModelRenderer*):
   - Unified high-craft Blender 5.3 `.glb` product renderer used in **both** the 5-product gallery stage and **360° Product Inspection** (eliminating the procedural box swap regression!).
   - Preserves true material hues on neighboring products (no muddy `0.34` color multiplication), enhances anodized clearcoat/walnut/brass/fabric PBR response, and implements **smooth axial sub-mesh cutaway disassembly** (`focusCutaway`) across all 8 real `.glb` models!
5. **`src/components/world/StationLightRig.tsx` + `src/data/galleryLighting.ts`** (*GalleryLighting*):
   - Keeps scene light count 100% constant (`0` shader recompiles on Intel Iris Xe) while blending into **product-specific 3-point lighting profiles** (`PRODUCT_LIGHTING_PROFILES`) + warm clerestory architectural fill during Collections.
6. **`src/components/world/stations/Exhibition.tsx`** (*ProductCarouselController*):
   - Orchestrates the **5-Product Desktop (`|diff| <= 2.45`) / 3-Product Tablet (`|diff| <= 1.45`) / Hero-Prioritized Mobile (`|diff| <= 1.28`)** spatial exhibition curve using actual model bounds, smooth selection choreography, click & hover handling on both product and stand, and ALPHA Ripple triggering.
7. **`src/components/overlays/ExhibitionOverlay.tsx` & `src/components/overlays/ProductFocusPanel.tsx`** (*ProductInformationPanel, GalleryNavigation & ProductInspectionController*):
   - Integrated architectural editorial dossier (no jumping e-commerce box), neighbor hover preview whisper, minimal `01 / 08` collection indicator, full gallery keyboard controls (`←`, `→`, `Enter`, `Escape`), bounded 360° zoom (`wheel` + `+`/`−` controls), ceramic-damped pointer/touch orbit, and configurable pointer-exit auto-return with complete state restoration.
