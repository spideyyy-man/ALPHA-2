# ALPHA 2.0 — FUTURE DESIGN SYSTEM & CIRCULAR SPATIAL COLLECTIONS

## 1. Creative Direction & Color System
ALPHA 2.0 operates as a future-facing sculptural audio-design experience (`HEAR THE UNSEEN.`), combining precision anodized alloys, ceramic frost mattes, deep obsidian clearcoat enamels, and spatial 3D staging without cyberpunk clichés, gaming HUDs, or concentric decorative rings.

| Token | Hex | Architectural & Hardware Role |
| :--- | :--- | :--- |
| `Obsidian Navy` | `#10152B` | Primary spatial environment, architectural panels, rotunda ground, and atmospheric depth |
| `Electric Ultramarine` | `#405CFF` | Flagship billet hardware (`Monolith 01`), horizon slits, and primary CTA (`Reserve`) |
| `Ion Cyan` | `#50D9E8` | Portable anodized hardware (`Nomad Pro`), optical halo luminaire, active focus rings, and rim accents |
| `Spectral Violet` | `#9875FF` | Stereo & event hardware (`Reference Duo`, `Titan 800`, `Terra Sub` surround), acoustic diffuser grazing |
| `Acid Lime` | `#D5F36A` | Selective compact finish (`Pulse Go`), pogo contacts (`Iso-Dock`), and active selection indicators |
| `Frost` | `#E8ECF5` | Primary display/editorial typography, ceramic frost enclosures (`Arc Cinema Bar`, `Iso-Dock`), and plinth slabs |

## 2. Typography Hierarchy
- **Display & Editorial Statements (`Instrument Serif`):**
  - Opening (`HEAR THE UNSEEN.`): `clamp(6.6rem, 12.0vw, 12.2rem)`
  - Product & Orbit Stage Headlines: `clamp(3.75rem, 5.3vw, 5.65rem)`
  - Closing Statement: `clamp(3.9rem, 5.6vw, 5.9rem)`
- **Interface & Editorial Copy (`General Sans`):** `15.5px–18.5px` body copy, `20px–29px` product titles, restrained navigation.
- **Verified Specifications (`IBM Plex Mono`, `tabular-nums`):** Secondary single-line engineering metrics and modal/destination tables.

## 3. Eight-Product Future Material Identity & Bespoke Orbit Stages
Every verified ALPHA product preserves its real `.glb` geometry (`mergeSceneByMaterial` for minimal draw calls) and receives an intentional industrial finish and custom-proportioned 3D architectural stage along the `r = 6.35m` circular path:

1. **ALPHA Monolith 01 (`$599`):** `Electric Ultramarine` billet + titanium trim + Ion Cyan horizon slit · Stage: `portal-monolith` (`0.68m` cantilevered Ceramic-Frost slab + architectural portal arch).
2. **ALPHA Reference Duo (`$1,149`):** `Spectral Violet` anodized monitors + Ceramic-Frost waveguides · Stage: `stereo-alcove` (`0.62m` wide phase-matched stereo bench + acoustic backdrop).
3. **ALPHA Arc Cinema Bar (`$749`):** `Ceramic Frost` horizontal blade + ultramarine acoustic weave · Stage: `horizon-blade` (`0.74m` `2.36m`-wide cantilevered horizon span).
4. **ALPHA Terra Sub (`$499`):** `Obsidian Enamel` clearcoat + `Spectral Violet` driver ring & isolation cones · Stage: `seismic-well` (`0.42m` grounded seismic plinth + angled diffuser blades).
5. **ALPHA Titan 800 (`$849`):** `Spectral Violet` & indigo performance tower · Stage: `tower-columns` (`0.28m` low terrace flanked by `2.48m` brushed titanium columns).
6. **ALPHA Nomad Pro (`$229`):** `Ion Cyan Alloy` IP67 capsule + frost-titanium handle · Stage: `terrace-steps` (`0.72m` stepped architectural pedestal).
7. **ALPHA Pulse Go (`$129`):** `Acid Lime Ceramic` pocket cylinder · Stage: `elevated-needle` (`0.88m` CNC-milled titanium column elevating the compact speaker to eye level).
8. **ALPHA Magnetic Iso-Dock & Strap (`$79`):** `Ceramic Frost` lathework + `Acid Lime` magnetic pogo pins · Stage: `atelier-vitrine` (`0.90m` industrial atelier display table).

## 4. Spatial State & Camera Architecture
- **Homepage (`/`, `ListeningRoomCanvas.tsx`):** Precompiled WebGL shaders behind Stage A (`HEAR THE UNSEEN.`), clean Stage B vertical masked exit before `assemblyProgress > 0`, parallel multi-vector room/furniture/product construction, progressive stage lighting, scroll-driven `RoomCameraDirector`, and independent clock-time GSAP product departures & 360° rotations.
- **Circular Spatial Collections (`/collections`, `SpatialOrbitCollections.tsx`):** Single unified `OrbitCameraAndLightingDirector` managing `overview` (elevated wide 3D circular gallery around `CentralArchitecturalAnchor`), `focus` (lateral stage framing + product-specific key/rim boost + non-boxy spatial editorial), and `inspect360` (direct 360° drag rotation & zoom on stage), with state-preserving `Return to Orbit`.
