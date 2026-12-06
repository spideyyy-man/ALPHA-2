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

## 3. Eight Authentic Commercial Speaker Architectures (`scripts/blender/generate_sculpted_products.py`)
1. **ALPHA Monolith 01 (`$599` — Marshall Woburn III / Stanmore III × JBL Authentics Reference):** Pebbled Tolex leatherette amplifier cabinet on 4 brass-collared rubber feet, salt-and-pepper woven acoustic fret grille framed in cold-rolled brass piping, lower brass valence strip with amber power jewel, raised 3D brass `ALPHA` badge, and a recessed top brushed-brass control panel with 3 knurled rotary EQ dials (`VOLUME`, `BASS`, `TREBLE`) + mechanical brass lever toggle switch.
2. **ALPHA Reference Duo (`$1,149` — Klipsch The Sevens × JBL L82 Studio Monitor Reference):** Hand-finished oiled-walnut studio monitor cabinets with 8 exposed forged hex baffle screws, recessed 90°×90° Tractrix compression horn tweeters, ribbed spun-copper cerametallic woofers with concave dust caps, and front laminar slot ports.
3. **ALPHA Arc Cinema Bar (`$749` — Marshall Heston 120 × Sonos Arc Ultra × JBL Bar 1300X Reference):** Continuous 270-degree wrap-around micro-perforated acoustic steel grille framed by upper/lower brushed-brass piping lines, recessed top Dolby Atmos perforated height bays, and a flush top brushed-brass roller control strip.
4. **ALPHA Terra Sub (`$499` — Sonos Sub 4 × JBL Authentics Sub Reference):** Sculpted rounded-rectangle monolithic pillar built around an iconic central open acoustic through-portal with chamfered brushed-brass inner bezels and dual inward-facing opposing racetrack force-cancelling woofers.
5. **ALPHA Titan 800 (`$849` — JBL PartyBox Stage 320 / Ultimate × Marshall Tower Reference):** Heavy-duty beveled stage tower with rear transport rollers, side armor ribs & recessed grab handles, dual 8-inch woofers encircled by warm-amber figure-8 illuminated light-guide rings, upper compression horn, lower SlipStream port, and a top recessed DJ/Live rotary dial & trigger pad console.
6. **ALPHA Nomad Pro (`$229` — JBL Boombox 3 / Charge 5 × Marshall Middleton Reference):** Tapered ballistic woven mesh barrel flanked by notched silicone bumper end-caps housing pulsing spun-copper passive bass radiators, crowned by a forged metal arch carry handle with a tactile terracotta silicone underside grip and top brass joystick knob.
7. **ALPHA Pulse Go (`$129` — Marshall Emberton III / Willen II Reference):** Armored pebbled-silicone pocket mini-amp with front & rear stereophonic perforated steel mesh grilles, brass piping & `ALPHA` badge, top multi-directional knurled brass joystick, 10-segment amber LED battery bar, and corner carry strap.
8. **ALPHA Magnetic Iso-Dock & Strap (`$79` — Marshall / JBL Slim Coaster Reference):** Ultra-slim 18 mm chamfered brushed-brass & pebbled-Tolex drop-in wireless charging coaster with 3 gold-plated pogo pins, front amber charge jewel, and detachable amplifier-style carry strap.
