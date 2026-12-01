# ALPHA 2.0 — Master Homepage Art Direction & Reconstruction
## Gates A–E Technical & Creative Architecture

---

## Gate A — Interior Architecture, Designer Furniture & 5-Layer Lighting

### 1. Reworked Architectural Composition (`ListeningRoomArchitecture.tsx`)
- **Eliminated Repetitive Slat Wall:** Replaced the 28-slat wall with a balanced architectural composition:
  - **Left Zone:** Three monumental horizontal-coursed **Pietra Grey stone slabs** (`8mm` recessed shadow reveals) + **cantilevered Pietra stone hearth bench** over a recessed **Smoked Walnut** plinth, framed by **floor-to-ceiling sinusoidal S-fold sheer linen drapery** (`residential_drapery.glb`) along the West mullioned glazing.
  - **Center Zone:** Proportioned **Deep Charcoal Mineral** architectural panels framing a **Recessed Smoked-Walnut Media Niche** (`2.66m × 1.64m × 0.14m`) with an integrated top linear LED grazer, flush anti-reflective dark-glass architectural screen, and custom-fitted `2.80m` Smoked Walnut & Pietra credenza.
  - **Right Zone:** Book-matched **Smoked Walnut joinery panels** flanking a **Recessed Kvadrat Acoustic Textile Niche** with 5 spaced architectural walnut acoustic fins and a concealed vertical wall-washer slot.
  - **East & Ceiling:** Warm dark textured plaster secondary wall with monolithic stone relief; dropped ceiling soffit with perimeter indirect cove and visible trimless recessed downlight apertures.

### 2. World-Space Analytical GI & Corner Ambient Occlusion (`architecturalShader.ts`)
- Custom GLSL `onBeforeCompile` shader extension injects room-corner contact occlusion (wall-floor, wall-ceiling, wall-wall, media-niche depth), furniture under-body proximity AO, directional West-glazing sky-bounce falloff, and sub-bit dithering at zero extra draw calls.

### 3. Sculpted Designer Furniture & Non-Repetitive Rug (`generate_residential_room_assets.py`, `roomTextures.ts`)
- **Sofa (`residential_sofa.glb`):** Subdivided plush cushions with natural crown, soft side belly, pinched corners, subtle fabric compression ripples, physical `6mm` raised **French welt piping seams**, continuous pelt-style UV unwrapping (zero shoulder streak artifacts), `MeshPhysicalMaterial` cloth sheen, and 3 coordinated charcoal/umber throw cushions.
- **Rug (`residential_rug.glb`):** Sculpted `18mm` wool pile with bound selvedge edges and a `1024×1024` multi-octave Perlin/FBM hand-loomed Tibetan wool & raw silk mélange texture (zero digital grid moiré).
- **Credenza & Coffee Table:** 4-door book-matched Smoked Walnut joinery credenza with `6mm` recessed shadow gaps & inset Pietra stone tray; uncluttered interlocking Honed Warm-Dark Stone & Smoked Walnut coffee table.

### 4. Five-Layer Photographic Lighting (`ListeningRoomLighting.tsx`)
- **Layer A (Ambient):** Restrained sky-to-smoked-oak hemisphere bounce (`0.56`).
- **Layer B (Practical):** Visible warm alabaster floor lamp (`2.3`) + recessed walnut niche linear wash (`2.15`) + trimless ceiling apertures.
- **Layer C (Indirect):** West architectural glazing daylight (`2.75`, 35mm tripod perspective at `y = 1.28m`) + soft lounge bounce (`1.15`).
- **Layer D (Product Rig):** Product-specific softbox key + grazing edge rim tracking active foreground product coordinates.
- **Layer E (Material Grazing):** Angled grazing wash across Smoked Walnut joinery, Pietra stone, and Kvadrat acoustic weave.

---

## Gate B — Manufactured Product Quality (`InstalledProductActor.tsx`)
- Upgraded all 5 ALPHA models to `MeshPhysicalMaterial` with `256×256` micro-crystalline bead-blasted anodized roughness/normal maps, directional hairline CNC-brushed titanium/stainless maps, pressed woven carbon-mineral cone maps, matte butyl elastomer surrounds, Kvadrat fabric `sheen`, and verified `THREE.Box3` 3D center pivots.

---

## Gate C — Mandatory Room & Product Reassembly (`assemblyController.ts`)
- **Intentional Initial Space (`p = 0`):** Begins in an atmospheric, legible structural steel-and-concrete shell lit obliquely through the open West daylight bay — never a pitch-black screen.
- **Parallel Construction (`p: 0 → 1`):** Smoked oak flooring, mineral & walnut wall bays, Pietra stone hearth, glazing, sheer linen drapery, hand-loomed rug, credenza, sofa, tables, floor lamp, and all 5 ALPHA products assemble simultaneously along smooth-acceleration / controlled-deceleration paths into the exact Gate A static composition.

---

## Gates D & E — Dual-Timeline Product Film & Monumental Editorial (`ProductFocusEditorial.tsx`)
- **Scroll Camera Timeline + Independent Time-Driven GSAP Product/Editorial Timeline:** Each product physically departs its room position into its alternating Left/Right foreground hero stage while rotating 360° into a curated three-quarter angle, followed by a brief automated detail zoom and manual drag/zoom inspection.
- **Redesigned Non-Boxy Editorial Composition:** Eliminated cramped dark dashboard rectangles and 3-column spec tables in favor of a spacious tonal editorial field, `56px–86px` `Instrument Serif` headlines, comfortable `18px–19px` `General Sans` descriptions, a single calm specification summary line, tactile finish swatches, and clear `Reserve` / `Specifications` actions.
