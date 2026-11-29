# ALPHA 2.0 — Cinematic Homepage Transformation
## Phase A: Honest Audit, Visual System, Material Calibration & Choreography Blueprint

---

## 1. Honest Audit of the Previous Build & Root-Cause Diagnosis

| Problem Identified | Root Cause in Previous Implementation | Concrete Architectural Fix |
|---|---|---|
| **Muddy brown/copper palette** | `#11100f` dark brown walls + dark brown oak floor + dark walnut console + `#e4c391` gold/brass accents repeated across buttons, eyebrows, badges, and every speaker trim ring. | Rebuild around **Mineral Slate & Warm Limestone**: `#111619` deep architectural slate background, `#293236` honed slate structure, `#D9D7D0` warm limestone plaster & upholstery, `#F0EEE8` porcelain type, `#84999B` muted mineral daylight, `#77736B` stone grey. Zero universal gold/copper UI accents. |
| **Artificial, plastic speaker materials** | `InstalledProductActor.tsx` collapsed sub-meshes into uniform glossy materials and inherited `[0.86, 0.69, 0.38]` mirror brass (`roughness: 0.20`) on every trim ring, rib, dustcap, and handle, plus flat untextured grey cones (`roughness: 0.35`). | Map each GLB's verified sub-meshes (`chassis`, `baffle`, `cone`, `surround`, `fabric`, `trim`, `plug`, `rubber`) to physically calibrated PBR materials with procedural brushed-metal, bead-blasted anodized, radial-cone, and fine woven-textile micro-normal & roughness maps. Default machined trims to **raw satin titanium/stainless (`#7d868c`, `roughness: 0.34`)**; use warm brass only when genuinely part of a selected finish or electrical pogo contact. |
| **Generic 3D configurator / HUD clutter** | Top bar had 12 pill buttons (`01 Monolith..05 Iso-Dock`, `MUTED`, `HIGH`, `BAG 0`); bottom-left had a permanent 7-button developer toolbar; right side had a dark rounded dashboard with 4 boxed spec tiles; bottom had a 3-card ecommerce grid. | Strip all HUD clutter: Stage 00 arrives with **no navbar**; minimal `ALPHA` wordmark + discreet `Menu` + subtle sound wave icon + thin edge progress line appear only after arrival. Replace bottom toolbar with whisper-quiet `Drag to explore` hint. Replace right panel with **center-origin gathering editorial typography & flat architectural surface**. Replace closing grid with a **calm wide architectural finale & editorial destination links**. |
| **Hidden room assembly** | A `0.94` opacity dark CSS overlay covered the viewport while the room only shifted `0.3m–0.5m` underneath, hiding the construction hook. | Retract Stage 01 typography cleanly *before* peak assembly so the 3D canvas is 100% unobstructed (`opacity: 0` veil), starting from an incomplete `#111619` architectural void as floor, walls, ceiling, window mullions, furniture, and all 5 ALPHA products assemble in parallel over wide `1.4m–2.8m` authored trajectories with contact settling. |
| **Static statues & repetitive scroll transitions** | Products sat completely motionless during scroll; every stop used a similar straight camera lerp. | Implement **per-product camera & transition choreography** (diagonal chair-past dolly, lateral wall tracking, descending crane-down, foreground rug/table parallax, grazing-angle rise) + **non-linear 20%/60%/20% 360° sculptural rotation** with X-axis depth reveal, subtle Z-axis sculptural inclination, and a short purposeful detail zoom settling into an angled **three-quarter view**. |

---

## 2. GLB Asset Inspection Summary (Retained & Material-Refined)

All 5 core product `.glb` models in `public/models/` have clean geometry, smooth normals (`norm: true`), and complete UV coordinates (`uv: true`), making them ideal foundations once their PBR materials and per-product lighting rigs are properly calibrated:

1. **`monolith_01.glb` (`404 KB`):** `chassis_body`, `front_baffle`, `tweeter_waveguide`, `tweeter_dome`, `woofer_cone`, `woofer_surround`, `radiator_left/right`, `heatsink_fin_0..8`, `binding_post`, `volume_dial`, `status_slit`.
   - *Material calibration:* Satin bead-blasted anodized slate chassis (`#1d2327`, `roughness: 0.36`, `metalness: 0.84` + fine bead-blast normal); matte dark polymer baffle (`#14181b`, `roughness: 0.66`); pressed carbon-mineral cone (`#1c2024`, radial micro-groove normal, `roughness: 0.54`); matte butyl rubber surround (`#101214`, `roughness: 0.86`); CNC satin stainless/titanium trim rings & phase plug (`#7c858b`, `roughness: 0.32`, radial brushed normal); muted porcelain status slit (`#d9d7d0`, `emissiveIntensity: 0.12`).
2. **`arc_cinema_bar.glb` (`238 KB`):** `arc_body`, `arc_fascia`, `arc_cone` (×3), `arc_atmos` (×2 up-firing), `arc_brass_rail`, `arc_trim`, `arc_plug`, `arc_foot`.
   - *Material calibration:* Brushed anodized architectural slate body (`#20262a`, linear brushed normal, `roughness: 0.34`); Kvadrat-grade charcoal acoustic textile fascia (`#1b2023`, fine weave normal, `roughness: 0.90`); precision satin alloy rail & Atmos rings (`#828b91`, `roughness: 0.31`).
3. **`terra_sub.glb` (`115 KB`):** `terra_body`, `terra_baffle`, `terra_cone`, `terra_surround`, `terra_dustcap`, `terra_port`, `terra_foot` (×4 cones).
   - *Material calibration:* Dense matte architectural slate-coated aluminum enclosure (`#191e21`, `roughness: 0.42`, `metalness: 0.72`); heavy matte elastomer 10" surround (`roughness: 0.86`); dark anodized concave dustcap (`#262c30`); machined satin stainless isolation feet (`#868f95`).
4. **`nomad_pro.glb` (`227 KB`):** `nomad_body`, `nomad_bumper` (×2), `nomad_cone` (×2), `nomad_radiator` (×2), `nomad_handle_bar`, `nomad_lug`, `nomad_btn`, `nomad_foot`.
   - *Material calibration:* Authentic tactical satin-anodized Field Olive alloy (`#354138`, `roughness: 0.38`, `metalness: 0.76`) with tactile matte vulcanized rubber end bumpers (`#16191b`, `roughness: 0.88`) and bead-blasted titanium carry handle (`#7e868a`).
5. **`iso_dock_residential.glb` (`107 KB`):** `dock_body` (lathed CNC billet), `dock_base_pad` (Sorbothane), `dock_mag_ring`, `dock_pin` (×3), `dock_strap` (coiled table strap), `dock_strap_clasp`.
   - *Material calibration:* Raw satin-lathed Grade-5 titanium body (`#9aa0a4`, radial lathe micro-normal, `roughness: 0.29`, `metalness: 0.89`), matte black Sorbothane isolation base (`roughness: 0.90`), genuine satin gold-plated electrical pogo pins (`#bfa26a`, `roughness: 0.28` — the *only* gold element because verified spec is *"Gold-Plated Magnetic Pogo Pins"*), and woven stone-slate ballistic nylon strap (`#2e3538`, `roughness: 0.88`).

---

## 3. Visual Identity & Typography System

### 3.1 Color Architecture
| Token | Hex | Architectural & Interface Role |
|---|---|---|
| `--alpha-void` | `#111619` | Deep architectural slate shadow, Stage 00 arrival environment, primary dark canvas |
| `--alpha-slate` | `#293236` | Honed slate hearth, structural mullions, subtle editorial surface hairlines |
| `--alpha-stone` | `#D9D7D0` | Warm architectural limestone plaster, Kvadrat bouclé seating, secondary copy |
| `--alpha-porcelain` | `#F0EEE8` | Primary `Instrument Serif` & `General Sans` typography, daylight speculars |
| `--alpha-mineral` | `#84999B` | Overcast Nordic window daylight tint, restrained active orientation accents |
| `--alpha-grey` | `#77736B` | Muted editorial metadata, `IBM Plex Mono` technical specifications |

### 3.2 Typography Hierarchy
- **Editorial Display (`Instrument Serif`, 400 & 400 Italic):** `HEAR THE UNSEEN.` opening statement, memorable product headlines (`40px–58px`), and closing architectural statement.
- **Brand & Body (`General Sans`, 400 / 500 / 600, self-hosted `.woff2`):** Discreet navigation, natural sentence-case descriptions (`15px–16px`, `1.65` line-height, `38–46ch` measure), and quiet interactive links.
- **Technical Precision (`IBM Plex Mono`, 400):** Strictly reserved for verified acoustic metrics (`36 Hz – 24 kHz`, `320W`, `290 × 185 × 140 mm`, `$599`).

---

## 4. Per-Product Camera Transitions & Sculptural 20% / 60% / 20% Choreography

| Chapter | Product | Spatial Room Transition | 360° Sculptural Rotation Curve (`evalSculpturalChoreography`) | Settled Three-Quarter Angle | Dedicated Lighting Rig |
|---:|---|---|---|---|---|
| **01** | **ALPHA Monolith 01** (`$599`) | Sweeping diagonal dolly past the warm-stone bouclé lounge chair toward the honed slate hearth bench | `+360°` spin (`0–20%` quick `38%` reveal → `20–80%` slow inspection + `+0.095 rad` X depth + `+0.042 rad` Z slant + `16%` detail zoom → `80–100%` quintic settle) | `-0.18 rad` (`-19°` off camera axis, catching West daylight on side passive radiator & chamfer) | Softbox `#F4F1EA` (`3.6`) + Nordic cool rim `#B8CCD2` (`2.4`) |
| **02** | **ALPHA Arc Cinema Bar** (`$749`) | Lateral architectural tracking glide across the North slate-to-plaster reveal seam | `-360°` restrained architectural spin (`0.05 rad` X, `0.020 rad` Z, `14%` detail zoom) preserving `1120mm` horizontal span | `-0.26 rad` (`-15°` subtle perspective above fluted limestone credenza) | Overhead-front `#F2EFE8` (`3.4`) + Atmos ring grazing `#C8D6DA` (`2.1`) |
| **03** | **ALPHA Terra Sub** (`$499`) | Descending crane-down arc past the cantilevered limestone console corner to floor height | `+360°` grounded spin (`0.055 rad` X, `0.016 rad` Z, `14%` detail zoom — zero weightless float) | `+0.34 rad` (`+26°` architectural cube stance on 4 machined isolation cones) | Low-angle `#EFECE4` (`3.5`) + batten-wall rim `#AFC2C7` (`2.2`) |
| **04** | **ALPHA Nomad Pro** (`$229`) | Sweeping pivot across the woven wool rug with foreground limestone tabletop parallax | `-360°` tactile capsule spin (`0.115 rad` X, `-0.045 rad` Z, `17%` detail zoom) + lighter mineral editorial surface | `-0.36 rad` (revealing front dual drivers, carry handle & vulcanized end radiator) | Close studio `#F5F3EC` (`3.3`) + cool edge `#BDD0D4` (`2.3`) |
| **05** | **ALPHA Magnetic Iso-Dock & Strap** (`$79`) | Rising diagonal pass over the bouclé sofa corner into steep grazing-light macro | `+360°` lathe-surface study (`0.145 rad` X, `0.032 rad` Z, `20%` close detail zoom) | `+0.54 rad` (grazing reflection across turned titanium bevel, gold pogo pins & coiled strap) | Steep raking `#F6F4EE` (`3.4`) + specular rim `#C4D5D8` (`2.6`) |
