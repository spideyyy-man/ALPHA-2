# ALPHA 2.0 — ARCHITECTURAL LISTENING SANCTUARY, SCULPTED HARDWARE & SPATIAL ORBIT

## 1. Google-Referenced Architectural Color & Material System
ALPHA 2.0 pairs **Norm Architects × Bang & Olufsen Contrast Collection × Devialet Listening Sanctuary** residential interior architecture (`HEAR THE UNSEEN.`) with tactile CNC-machined audio hardware and a circular 3D Spatial Collections gallery.

### 60 / 30 / 10 Architectural Listening Room Palette
| Proportion | Surface / Element | Material & Hex |
| :--- | :--- | :--- |
| **60% Foundation** | Center Architectural Wall & Ceiling Soffit | Hand-troweled Warm Anthracite Tadelakt Plaster (`#2A2724`) |
| **60% Foundation** | Left Courtyard Masonry & Hearth Plinth | Coursed Honed Warm Limestone / Roman Travertine (`#D2CABE`) |
| **60% Foundation** | Structural Floor | Wide-Plank Dinesen Smoked Oak (`#9E856E` over smoked umber planks) |
| **60% Foundation** | West Courtyard Glazing Veil | Floor-to-ceiling Sheer Oatmeal Linen Drapery (`#ADA396`) |
| **30% Tactile Softness & Joinery** | Curved Capsule Lounge Sofa | Raw Oatmeal / Cashmere Kvadrat Bouclé (`#C6BDB0`) w/ Chalk (`#DCD5C9`) & Terracotta-Umber (`#7D5947`) cushions |
| **30% Tactile Softness & Joinery** | Lounge Rug & Reading Chair | Hand-Loomed Oatmeal Wool Rug (`#B8AEA0`) & Warm Stone-Greige Wool Chair (`#968C80`) |
| **30% Tactile Softness & Joinery** | Acoustic Feature Wall & Credenza Body | Oiled Smoked Walnut Acoustic Slats & Joinery (`#7D573E`) over charcoal-taupe acoustic felt |
| **10% Definition & Lighting** | Coffee Table Top, Plinths & Mullions | Honed Dark Basalt (`#262422`), Brushed Pewter-Titanium (`#524E49`), Brushed Champagne-Bronze (`#A8947A`), and `2700K` Honed Alabaster Diffusers (`#F4E8D4`) |

### Contrast Collection Hardware Finishes (`FINISH_SWATCHES`)
| Key | Finish Name | Chassis Hex | Secondary Material | Trim Alloy |
| :--- | :--- | :--- | :--- | :--- |
| `ultramarine` | `Mineral Cobalt` | `#233A63` | Smoked Bronze / Walnut | Champagne-Titanium (`#B9B2A6`) |
| `frost` | `Ceramic Alabaster` | `#DED8CD` | Oiled Smoked Walnut (`#7A563E`) | Warm Champagne (`#C4B299`) |
| `obsidian` | `Anthracite Billet` | `#1F1E1D` | Smoked Walnut (`#6B4C38`) | Brushed Titanium (`#9E9589`) |
| `cyan` | `Nordic Sage` | `#4A5D53` | Oiled Walnut (`#825D44`) | Brushed Pewter (`#BDB5A8`) |
| `violet` | `Smoked Bronze` | `#57473E` | Honed Limestone (`#C8BFB2`) | Champagne-Bronze (`#D0BC9C`) |
| `lime` | `Terracotta Clay` | `#A4573D` | Honed Limestone (`#CFC5B7`) | Brushed Pewter (`#C5B69E`) |

## 2. Smooth Zero-Pop Hydraulic Room Assembly (`/`)
- **Frame-Rate-Independent Exponential Smoothing:** `ListeningRoomCanvas.tsx` advances `liveTimeline.smoothedAssemblyProgress` toward `liveTimeline.assemblyProgress` (`k = 1 - Math.exp(-delta * 7.2)`).
- **$C^2$-Continuous Quintic-to-Hydraulic Deceleration (`evalStageProgress`):** Eliminates all sudden velocity jumps and artificial end-bounce twitches (`-Math.sin`).
- **True Off-Frustum & Recessed Trajectories:** Every architectural slab, piece of furniture, and installed speaker enters smoothly from beyond the camera frustum or recessed floor/ceiling pockets (`visible = tStage > 0.001` with `0.001 -> 1.0` scale-in while off-screen), eliminating mid-air boolean pops.

## 3. Eight Sculpted 3D Product Architectures (`scripts/blender/generate_sculpted_products.py`)
1. **ALPHA Monolith 01 (`$599`):** Boat-tail tapered superellipse billet column, radial dispersion vanes inside the upper waveguide horn, high-excursion woofer with concentric tension rib, recessed top CNC rotary crown dial, and 7-slat louvered side force-cancelling chambers.
2. **ALPHA Reference Duo (`$1,149`):** Tapered acoustic monitor cabinets wrapped in 8-rib vertical fluted oiled-walnut side cheeks (Beolab 28 inspired) on floating stand necks & chamfered bases.
3. **ALPHA Arc Cinema Bar (`$749`):** Swept sailboat-keel hull anchored by a central gyroscopic coaxial dialogue sphere + gimbal ring (Devialet Dione × B&O Theatre inspired), 26 vertical oiled-walnut acoustic slats, L/R mid-bass woofers, and louvered Dolby Atmos top wells.
4. **ALPHA Terra Sub (`$499`):** Organic superellipse seismic vessel suspended on an interlocking CNC cross-beam billet cradle & 4 floor isolation spikes, with dual opposing front & rear 10-inch concave drivers.
5. **ALPHA Titan 800 (`$849`):** Faceted-tapered acoustic tower with angled oiled-walnut side wing blades, dual 8-inch woofers, laminar port fins, and a top-mounted 180° acoustic dispersion lens pod (Beolab 50 inspired).
6. **ALPHA Nomad Pro (`$229`):** Oval stadium basket-capsule wrapped in 36 alternating anodized & oiled-walnut vertical ribs beneath a sweeping pivoting billet arch handle (Beosound A5 inspired).
7. **ALPHA Pulse Go (`$129`):** Lathe-sculpted circular-stadium pebble with 4 concentric radial acoustic louver rings and an integrated billet strap eyelet & woven cord loop.
8. **ALPHA Magnetic Iso-Dock & Strap (`$79`):** 3-tier lathe-turned decoupling plinth with 48 micro-fluted perimeter notches, Sorbothane base, recessed magnetic dish, 3 collared gold-champagne pogo pins, and flat-laid braided strap w/ clasp.
