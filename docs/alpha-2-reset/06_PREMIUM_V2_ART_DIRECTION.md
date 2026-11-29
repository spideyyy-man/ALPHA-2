# ALPHA 2.0 — V2 PREMIUM HOMEPAGE ART DIRECTION & CHOREOGRAPHY SPECIFICATION
## Gate 1: Visual Identity, Typography Scale, Residential Materiality & Lighting Architecture

---

## 1. Opening Environment & Elimination of Concentric Banding

- **Removed Completely:** All circular/concentric CSS `radial-gradient(...)` overlays that previously caused 8-bit circular Mach-band rings across the opening viewport.
- **New Opening Spatial Canvas:**
  - The visitor enters the live 3D architectural space directly in `#0D0F11` deep obsidian shadow.
  - Believable directional light enters obliquely from the tall West architectural glazing, casting a long, quiet diagonal gradient across the dark datum plane with natural spatial depth between foreground and background.
  - A subtle procedural filmic micro-grain (`2.2%` opacity, non-repeating organic dither) eliminates 8-bit monitor banding while giving dark architectural surfaces tactile photographic richness.

---

## 2. Cohesive Luxury Architectural & Editorial Palette

| Role | Token / Surface | Hex / Value | Physical Material Counterpart |
|---|---|---|---|
| **Deep Architectural Void** | `--alpha-void` | `#0D0F11` | Shadowed obsidian architectural envelope |
| **Editorial Matte Plane** | `--alpha-surface` | `rgba(17, 18, 19, 0.88)` | Matte mineral paper / smoked obsidian plane (non-glassmorphic) |
| **Primary Display Ivory** | `--alpha-ivory` | `#F5F1E9` | Warm museum rag / porcelain highlight (`>15:1` contrast) |
| **Readable Body Copy** | `--alpha-copy` | `#DDD6CA` | Warm honed limestone text (`>11:1` contrast) |
| **Secondary Muted Label** | `--alpha-muted` | `#9E968B` | Weathered warm stone (`>5.8:1` WCAG AA contrast) |
| **Restrained Luxury Accent** | `--alpha-accent` | `#C7BCA9` | Brushed warm platinum-champagne hairline |
| **Dark American Walnut** | 3D Millwork & Battens | `#3E2A1E` / `#4E3628` | Oiled fluted walnut credenza, turned side table, acoustic slats |
| **Smoked European Oak** | 3D Wide-Plank Floor | `#332821` / `#43352B` | Satin-oiled wide-plank architectural timber flooring (`roughness: 0.50`) |
| **Honed Roman Travertine** | 3D Stone Slabs | `#C8BEB0` | Veined natural travertine coffee table & credenza slab (`roughness: 0.72`) |
| **Pietra Charcoal Slate** | 3D Hearth & Sills | `#1E2225` | Honed dark architectural stone hearth & window sill (`roughness: 0.64`) |
| **Cashmere-Oatmeal Bouclé** | 3D Sofa & Lounge Chair | `#CFC5B6` / `#BFB4A4` | Heavy woven Kvadrat bouclé upholstery (`roughness: 0.92`) |
| **Espresso-Saddle Pillows** | 3D Throw Cushions | `#3D2E26` | Deep espresso wool-cashmere lumbar cushions |
| **Raw Wool & Jute Rug** | 3D Area Rug | `#746A5E` | Textured flatweave architectural rug with dark border |

---

## 3. Responsive Luxury Typography System

- **Expressive Editorial Headlines:** `Instrument Serif` (400 Regular & Italic)
- **Navigation, Product Titles, Body & Actions:** `General Sans` (400, 500, 600 — self-hosted `.woff2`)
- **Restrained Technical Metrics Only:** `IBM Plex Mono` (400 — tabular numerals strictly for secondary technical values)

| Role | Font | Desktop (`>=1280px`) | Tablet (`768–1279px`) | Mobile (`<768px`) | Leading / Tracking |
|---|---|---|---|---|---|
| **Opening (`HEAR THE UNSEEN.`)** | `Instrument Serif` | `clamp(5.0rem, 9.8vw, 9.2rem)` | `clamp(3.8rem, 8.8vw, 5.5rem)` | `clamp(2.85rem, 12vw, 3.9rem)` | `0.98` / `-0.025em` |
| **Product Editorial Headline** | `Instrument Serif` | `clamp(2.85rem, 4.3vw, 4.25rem)` | `clamp(2.25rem, 3.9vw, 3.0rem)` | `clamp(1.95rem, 7.2vw, 2.45rem)` | `1.03` / `-0.018em` |
| **Closing Brand Statement** | `Instrument Serif` | `clamp(3.2rem, 5.4vw, 5.0rem)` | `clamp(2.5rem, 4.8vw, 3.4rem)` | `clamp(2.1rem, 8.0vw, 2.75rem)` | `1.02` / `-0.02em` |
| **Product Name** | `General Sans` (500) | `clamp(1.35rem, 1.8vw, 1.75rem)` | `1.30rem` | `1.15rem` | `1.20` / `-0.01em` |
| **Category Identifier** | `General Sans` (500) | `14px` | `13.5px` | `12.5px` | `1.30` / `0.07em` |
| **Editorial Description** | `General Sans` (400) | `17.5px` (`38–44ch`) | `16px` | `15px` | `1.64` / `-0.005em` |
| **Price** | `General Sans` (500) | `clamp(1.6rem, 2.1vw, 2.0rem)` | `1.50rem` | `1.35rem` | `1.10` / `-0.015em` |
| **Secondary Specs (3 items)** | `General Sans` + `IBM Plex Mono` | `13.5px` | `13px` | `12.5px` | `1.45` / `0.01em` |

---

## 4. Multi-Layered Photographic Lighting Architecture

### A. Residential Architectural Lighting
1. **Natural West Window Daylight (`DirectionalLight`, `#DCE6EE`, `intensity: 2.35`):** Casts crisp-soft mullion shadows across the smoked-oak floor, lounge chair, and travertine coffee table, creating natural specular floor roll-off.
2. **Warm 3000K Ceiling Cove Grazing Wash (`PointLight` / `Rect-like wash`, `#F6E2C6`, `intensity: 2.6`):** Grazes the North warm-charcoal limewash plaster and oiled walnut vertical acoustic slats without turning the room orange.
3. **East Gallery Indirect Fill (`PointLight`, `#E8DFD3`, `intensity: 1.05`):** Lifts dark architectural corners with realistic warm-stone bounce.
4. **Intimate Floor Lamp Pool (`PointLight`, `#F5DFBE`, `intensity: 1.85`):** Casts a warm residential reading pool onto the bouclé sofa arm and walnut side table.
5. **Hemisphere Sky-to-Oak Bounce (`HemisphereLight`, `#B5C4CC` / `#382D25`, `intensity: 0.68`):** Bridges cool window sky light with warm timber floor bounce.

### B. Dedicated Foreground Product Studio Rig
- When a product departs its room position into the foreground presentation stage, a dedicated **Product Softbox Key (`SpotLight`) + Grazing Edge Rim (`PointLight`) + Subtle Under-Fill** tracks the live 3D world position of that active product actor smoothly, revealing CNC-brushed chamfers, bead-blasted anodized aluminum, woven Kvadrat acoustic fabric, and pressed carbon-mineral cones without artificial bloom or neon glow.

---

## 5. Dual Independent Animation System & Alternating Composition

- **Timeline A (Scroll-Driven Camera):** Smooth spatial navigation through the residence (`room-complete` → `camera-approach` → `next-product-transition` → `closing`).
- **Timeline B (Time-Driven GSAP Product & Editorial Choreography):** Triggered upon camera arrival at a product chapter (`product-launch` → `product-rotation` + `editorial-reveal` → brief detail zoom → `inspection` → `product-exit`). Runs on real clock time via GSAP regardless of scroll speed, protected by a gentle non-trapping transition buffer.

| Stop | Product | Hero Stage Side | Editorial Entrance Origin | Editorial Resting Side |
|---|---|---|---|---|
| **01** | `ALPHA Monolith 01` | **Left** | **From Left** (emerges from product wake) | **Right** |
| **02** | `ALPHA Arc Cinema Bar` | **Right** | **From Right** (emerges from product wake) | **Left** |
| **03** | `ALPHA Terra Sub` | **Left** | **From Left** (emerges from product wake) | **Right** |
| **04** | `ALPHA Nomad Pro` | **Right** | **From Right** (emerges from product wake) | **Left** |
| **05** | `ALPHA Magnetic Iso-Dock & Strap` | **Left** | **From Left** (emerges from product wake) | **Right** |
