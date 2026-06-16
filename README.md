# 🪐 Solar System 3D

An interactive, cinematic 3D solar system built with **React + TypeScript + Three.js (React Three Fiber)**. Explore all 8 planets, the Sun, and the Moon with realistic relative motion, procedural surfaces, custom GLSL shaders, and a glassmorphism space UI.

### ▶ [Live Demo](https://solar-system-3d-weld.vercel.app/)

![Solar System 3D — Saturn and its rings](docs/screenshot.jpg)

## Features

- **Full solar system** — Sun, Mercury → Neptune, plus Earth's Moon (nested orbit), with axial tilt, retrograde rotation (Venus, Uranus), and real orbital/rotation period ratios
- **Real NASA-derived imagery** — every planet, the Moon, and Saturn's rings use real texture maps (bundled locally in `public/textures`, ~11 MB); Earth gets day + night-city-lights + normal + cloud maps, and the sky is a real Milky Way panorama. Procedural canvas textures remain as an automatic offline fallback
- **Live Earth** — on load, Earth's rotation is set from the real UTC clock so the day/night terminator matches the actual world right now
- **Custom shaders** — animated fbm-plasma Sun, fresnel atmospheric scattering shells
- **Cinematic effects** — HDR bloom, vignette, sun halo, shadows, GSAP camera fly-in
- **Click any body** — smooth camera chase transition + info panel (diameter, distance, moons, orbital period, temperature, facts)
- **Time controls** — play/pause, 1×/10×/100×, reverse time
- **Guided tour** — narrated stop-by-stop journey from the Sun to Neptune
- **Education panel** — size & distance comparisons, fact cards
- **Search** — find bodies by name, fact, or description
- **Mini map** — live top-down system view with camera position marker
- **Performance** — adaptive DPR, automatic quality scaling on FPS decline, LOD geometry, FPS monitor, code-split bundles
- **Responsive** — works on desktop, tablet, and mobile

## Quick start

```bash
npm install
npm run dev      # → http://localhost:5173
```

```bash
npm run build    # type-check + production build to dist/
npm run preview  # serve the production build locally
```

Requires Node 18+ and a WebGL 2 capable browser.

## Controls

| Action | Input |
| --- | --- |
| Orbit camera | Left-drag |
| Pan | Right-drag |
| Zoom | Scroll / pinch |
| Focus a planet | Click it (or use Search / Learn panel) |
| Clear focus | Click empty space or ✕ |
| Reset view | ⌂ Reset button |

## Architecture

```
src/
 ├── components/        # CameraRig, SimulationClock, ErrorBoundary
 │   ├── environment/   # Nebula + space dust point clouds
 │   └── ui/            # Glassmorphism overlay (panels, controls, minimap…)
 ├── scenes/            # Canvas + scene graph + post-processing
 ├── planets/           # Sun, Planet, Atmosphere, SaturnRings, OrbitPath
 ├── hooks/             # useFps
 ├── store/             # Zustand state (focus, time controls, tour, quality)
 ├── shaders/           # GLSL: sun plasma, fresnel atmosphere
 ├── utils/             # simulation clock & orbital math, texture generators
 └── data/              # Planet data models (real NASA-sourced stats)
```

**Key design decisions**

- The simulation clock (`utils/simulation.ts`) is a mutable module value advanced inside `useFrame`, so time scrubbing never re-renders React.
- Bodies register their `Object3D` in a `bodyRegistry`; the camera rig reads live world positions, so it can chase a moon nested inside a moving planet group.
- Scene scale is artistic (compressed distances/sizes) but **period ratios are real** — Jupiter really takes 11.9× longer than Earth to orbit.
- `PerformanceMonitor` + the `quality` store flag automatically halve geometry, stars, and shadow work on slow devices.

## Tech stack

React 18 · TypeScript (strict) · Vite · Three.js · @react-three/fiber · @react-three/drei · @react-three/postprocessing · GSAP · Framer Motion · Zustand · Tailwind CSS

## Texture credits

- Planet, Moon, ring, and Milky Way maps: [Solar System Scope](https://www.solarsystemscope.com/textures/) (CC BY 4.0, based on NASA imagery)
- Earth normal map: [three.js examples](https://github.com/mrdoob/three.js) (MIT; NASA-derived)
