# ALPHA 2.0 — FUTURE-FACING DESIGN SYSTEM, EXHIBITION PRODUCT DETAILS & SPATIAL ORBIT

## 1. Future-Facing Brand Palette & Material Hierarchy (`src/design-system/tokens.ts`)
ALPHA 2.0 is designed as an **exhibition of extraordinary engineered audio objects (`HEAR THE UNSEEN.`)**—eliminating dated brown, burgundy, beige, and gold tones in favor of a disciplined architectural & industrial palette:

| Token Role | Hex | Application |
| :--- | :--- | :--- |
| **Deep Space** | `#111827` | Contrast & architectural depth (never an all-black environment) |
| **Frost** | `#E9EDF5` | Primary architectural surfaces, exhibition plinths, readability & visual breathing room |
| **Electric Blue** | `#4263FF` | Primary brand CTA & flagship satin-anodized chassis finish |
| **Ion Cyan** | `#26C6DA` | Active interface indicators, optical telemetry & controlled rim lighting |
| **Violet** | `#9B83FF` | Selective spectral finish & accent |
| **Acid Lime** | `#C9EF69` | Selective precision detail & portable finish |
| **Soft Graphite** | `#30394B` | Structural shells, contrast plinths under Ceramic Frost hardware & scannable cards |
| **Muted Silver** | `#AEB8CA` | CNC-brushed titanium hardware, mullions & supporting typography |

### Engineered Hardware Finishes (`FINISH_SWATCHES` & `productHardwareMaterial.ts`)
All eight manifold Blender `.glb` instruments in `public/models/` are preserved geometrically and shaded via physically plausible industrial materials:
- **Satin Anodized Aluminum & Industrial Enamel:** `Electric Blue (#4263FF)`, `Deep Space (#1B2436)`, `Ion Cyan (#26C6DA)`, `Spectral Violet (#9B83FF)`, `Acid Lime (#C9EF69)`.
- **Honed Ceramic Matte:** `Ceramic Frost (#E9EDF5)` paired with Soft Graphite (`#252F42`) contrast plinths so light enclosures maintain 100% silhouette separation.
- **CNC-Brushed Titanium & Cerametallic Drivers:** `#DCE3F0` / `#AEB8CA` rotary dials, control decks, waveguide bezels, and `#CFD8E8` cerametallic cones replacing all legacy brass/copper.

## 2. Typography Hierarchy (`src/index.css`)
- **Instrument Serif:** Reserved strictly for selected hero statements (`HEAR THE UNSEEN.`, closing hero statement, Circular Gallery header).
- **General Sans:** Strong, immediately readable product names (`42px–54px`), prominent 1-sentence positioning statements (`18px–22px`), section headings, navigation, and comfortable body copy (`15px–17px`).
- **IBM Plex Mono:** Scannable technical specifications, SKUs, acoustic metrics, dimensions, and I/O architecture.

## 3. Exhibition-Grade Product Details (`/products/:id`, Homepage Chapters & Collections Focus)
Every product view allocates **58–60% of desktop composition** to a brightly lit interactive 3D stage (with product-specific `studioFraming`, zoom, 360° drag rotation, and contrast-paired plinths) and **40–42%** to a structured exhibition sheet containing all 10 verified elements:
1. Contextual category & SKU badge
2. Large `General Sans` product name
3. Prominent 1-sentence positioning statement
4. Supporting description
5. 3 visual Key Benefit modules (`metric` + `title` + `detail`)
6. Grouped technical specifications (`Acoustic Performance`, `Physical Architecture`, `Connectivity & Power`)
7. Verified material finishes with `materialNote`
8. Verified system compatibility & connectivity
9. Clear price
10. Unmistakable `Electric Blue (#4263FF)` primary Reserve action

## 4. Circular Spatial Collections (`/collections` & `?orbitProto=3`)
- Tightened `ORBIT_RADIUS = 5.05m` with close overview framing (`9.95m` desktop, `fov = 40°`), pushed-back fog (`23m–48m`), dual-sided gallery lighting, and a high-contrast **Ceramic Frost concentric exhibition ring (`#D8E0EE`)** with radial **Brushed Titanium** sector inlays so circular spatial organization and all 8 stages read within 4 seconds.
- Supports `?orbitProto=3` (`Monolith 01`, `Arc Cinema Bar`, `Nomad Pro`) prototype verification as well as the full 8-instrument Circular Gallery (`overview` -> `focus` -> `inspect360`).
