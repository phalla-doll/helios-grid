# Helios Grid — Isometric & Dynamic Particle UI Experiment

An interactive product-marketing UI experiment pairing custom 30° isometric line-art illustrations, procedural painterly meadow textures, and a 60fps HTML5 Canvas particle engine that self-assembles into live energy metrics flat on the isometric ground plane.

## Overview

The showcase presents three side-by-side renewable energy cards driven by a unified 24-hour day-to-night cycle:

1. **Sun on the roof** — Modern isometric home with a 6×2 orange solar array, wall-mounted battery charger, and white EV parked in the driveway. Solar output rises to **6.4kW** during midday and drops to **0.0kW** after dark while the panels dim and the house windows and headlights softly illuminate.
2. **Wind after dark** — Two-tone golden meadow and emerald hillside with spinning blue-and-white wind turbines. Rotor velocity and particle output climb from **1.8MW** in daytime to **8.2MW** at night as the turbines pick up warm amber accents and navigation beacons.
3. **Charged by morning** — Royal-blue electric semi-truck tractor with a white battery pack module parked alongside twin depot charging pedestals. Overnight off-peak charging progresses from **18%** through **46%** and **74%** up to **100%** by morning as the depot charge bars and headlights glow.

## Key Visual & Interactive Techniques

- **True 30° Isometric SVG Projection (`src/utils/iso.ts`)**  
  Architectural geometry (walls, roof pitches, solar cells, vehicles, charging pedestals, and roadway curbs) is projected from 3D coordinates `(x, y, z)` onto a uniform 30° isometric plane for razor-sharp, consistent line art.
- **Procedural Painterly Meadow Backdrops (`src/components/scenes/PainterlyGround.tsx`)**  
  Each card pre-renders deterministic Day and Night canvases with layered brushstroke grass and golden wheat textures, cross-fading smoothly with zero per-frame redraw overhead and melting seamlessly into the card body.
- **Isometric Ground-Projected Particle Metrics (`src/components/ParticleMetricCanvas.tsx`)**  
  Target numerals are sampled from an offscreen canvas and affine-projected onto the horizontal 30° isometric ground plane (`+u` down-right, `+v` down-left). Up to ~900 leaf/petal-shaped particles shift smoothly from crisp white in daylight to warm golden-amber at night, spring-morphing on metric changes and scattering with a rotational wake under pointer movement or clicks.
- **24-Hour Celestial Horizon Controller (`src/components/CycleController.tsx`)**  
  Features a draggable sky-spectrum timeline with hover time preview, a morphing solid Sun-to-Moon orb thumb, a circular play/pause progress ring, live phase readout, and a spring-gliding Day/Night toggle backed by cubic ease-in-out transitions and three-stop Day → Twilight → Night color interpolation (`src/utils/color.ts`).
- **Interactive Sizing Calculators (`src/components/EnergyPlannerModal.tsx`)**  
  Each card's call-to-action (*Size your roof*, *Meet the turbines*, *Plan a depot*) opens a live calculator for rooftop solar sizing, hillside wind output curves, or overnight fleet depot scheduling.

## Project Structure

```text
src/
├── App.tsx                                 # 24-hour simulation state, eased transitions, 3-card layout
├── index.css                               # Tailwind v4 theme typography and range styling
├── utils/
│   ├── color.ts                            # Continuous 2-stop and 3-stop twilight color interpolation
│   └── iso.ts                              # 30° 3D-to-2D isometric projection utilities
└── components/
    ├── EnergyCard.tsx                      # Portrait card frame, seamless bottom fade, particle layer
    ├── ParticleMetricCanvas.tsx            # 60fps isometric ground-plane particle simulation
    ├── CycleController.tsx                 # Custom 24-hour celestial scrubber & solid icon controls
    ├── EnergyPlannerModal.tsx              # Interactive solar, wind, and depot calculators
    └── scenes/
        ├── PainterlyGround.tsx             # Pre-rendered Day/Night textured grass & wheat canvas
        ├── SolarHouseScene.tsx             # Card 1 isometric house, solar array & EV
        ├── WindHillScene.tsx               # Card 2 isometric hillside & animated wind turbines
        └── DepotTruckScene.tsx             # Card 3 isometric electric semi & charging pedestals
```

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 8** + **Tailwind CSS v4**
- **HTML5 Canvas 2D** (procedural ground textures & interactive particle physics)
- **Inline Isometric SVG** (animated scenes & solid-variant UI icons)

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server on http://localhost:3000
npm run dev

# Type-check
npm run lint

# Build for production
npm run build
```
