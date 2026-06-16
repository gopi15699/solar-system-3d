import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import {
  AdaptiveDpr,
  OrbitControls,
  PerformanceMonitor,
  Stars,
} from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { MOON, PLANETS } from "../data/planets";
import { useSolarSystem } from "../store/useSolarSystem";
import { Sun } from "../planets/Sun";
import { Planet } from "../planets/Planet";
import { OrbitPath } from "../planets/OrbitPath";
import { Nebula } from "../components/environment/Nebula";
import { MilkyWay } from "../components/environment/MilkyWay";
import { CameraRig } from "../components/CameraRig";
import { SimulationClock } from "../components/SimulationClock";
import { DEFAULT_CAMERA } from "../utils/simulation";

/** Everything inside the WebGL canvas */
function SceneContents() {
  const focusedBodyId = useSolarSystem((s) => s.focusedBodyId);
  const autoRotate = useSolarSystem((s) => s.autoRotate);
  const quality = useSolarSystem((s) => s.quality);
  const setQuality = useSolarSystem((s) => s.setQuality);
  const setReady = useSolarSystem((s) => s.setReady);

  // First commit of the 3D tree = scene is ready; dismiss the loading screen
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 600);
    return () => window.clearTimeout(id);
  }, [setReady]);

  return (
    <>
      <SimulationClock />
      <CameraRig />

      {/* Deep space environment: real Milky Way panorama + parallax stars */}
      <MilkyWay />
      <Stars
        radius={300}
        depth={90}
        count={quality === "high" ? 7000 : 2500}
        factor={4}
        saturation={0.15}
        fade
        speed={0.4}
      />
      <Nebula />

      {/* The system */}
      <Sun />
      {PLANETS.map((planet) => (
        <group key={planet.id}>
          <OrbitPath
            radius={planet.orbitRadius}
            highlighted={focusedBodyId === planet.id}
          />
          <Planet
            body={planet}
            satellites={planet.id === "earth" ? [MOON] : []}
          />
        </group>
      ))}

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        autoRotate={autoRotate}
        autoRotateSpeed={0.4}
        minDistance={3}
        maxDistance={260}
        zoomSpeed={0.8}
      />

      {/* Cinematic post-processing: bloom sells the Sun, vignette frames it.
          No MSAA — bloom's mipmap blur hides aliasing far more cheaply. */}
      <EffectComposer multisampling={0}>
        {/* Threshold ~1: only HDR pixels bloom — i.e. the Sun's shader
            (which outputs 2×+) — never sunlit planet surfaces */}
        <Bloom
          intensity={1.1}
          luminanceThreshold={1.0}
          luminanceSmoothing={0.4}
          mipmapBlur
        />
        <Vignette eskil={false} offset={0.18} darkness={0.85} />
      </EffectComposer>

      {/* Drop render resolution / quality automatically when FPS dips */}
      <AdaptiveDpr pixelated />
      <PerformanceMonitor
        onDecline={() => setQuality("low")}
        onIncline={() => setQuality("high")}
      />
    </>
  );
}

/** Canvas wrapper — owns the WebGL context, shadows, and Suspense fallback */
export function SolarSystemScene() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{
        position: [DEFAULT_CAMERA.x, 140, 260],
        fov: 50,
        near: 0.1,
        far: 1200,
      }}
      gl={{
        antialias: false,
        powerPreference: "high-performance",
        // Keep the framebuffer so the canvas can be captured to an image
        preserveDrawingBuffer: true,
      }}
      onPointerMissed={() => {
        // Click on empty space clears focus (but not during the tour)
        const { tourActive, setFocus } = useSolarSystem.getState();
        if (!tourActive) setFocus(null);
      }}
    >
      <Suspense fallback={null}>
        <SceneContents />
      </Suspense>
    </Canvas>
  );
}
