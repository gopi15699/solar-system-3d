import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import {
  Group,
  MathUtils,
  Mesh,
  SRGBColorSpace,
  Texture,
  TextureLoader,
} from "three";
import type { BodyData } from "../data/planets";
import { useSolarSystem } from "../store/useSolarSystem";
import {
  bodyRegistry,
  getOrbitPosition,
  getRealTimeRotationOffset,
  getRotationAngle,
  sim,
} from "../utils/simulation";
import {
  createBodyTexture,
  createBumpTexture,
  createCloudTexture,
} from "../utils/textures";
import { Atmosphere } from "./Atmosphere";
import { SaturnRings } from "./SaturnRings";
import { MinorMoon } from "./MinorMoon";

interface PlanetProps {
  body: BodyData;
  /** Moons orbiting this planet, rendered nested so they follow it */
  satellites?: BodyData[];
}

type RealMaps = Partial<Record<"day" | "night" | "normal" | "clouds", Texture>>;

/**
 * Loads the body's real imagery (if any) off the render path. Returns null
 * until every map has arrived; on any failure the caller simply keeps the
 * procedural texture, so the app still works fully offline.
 */
function useRealMaps(body: BodyData): RealMaps | null {
  const [maps, setMaps] = useState<RealMaps | null>(null);

  useEffect(() => {
    if (!body.maps) return;
    let cancelled = false;
    const loader = new TextureLoader();
    const entries = Object.entries(body.maps) as [keyof RealMaps, string][];

    Promise.all(
      entries.map(
        ([key, url]) =>
          new Promise<[keyof RealMaps, Texture]>((resolve, reject) =>
            loader.load(
              url,
              (tex) => {
                // Color images are sRGB; normal maps and grayscale cloud
                // alpha masks must stay linear
                if (key === "day" || key === "night")
                  tex.colorSpace = SRGBColorSpace;
                tex.anisotropy = 8;
                resolve([key, tex]);
              },
              undefined,
              reject
            )
          )
      )
    )
      .then((loaded) => {
        if (cancelled) return;
        setMaps(Object.fromEntries(loaded) as RealMaps);
      })
      .catch(() => {
        /* keep procedural fallback */
      });

    return () => {
      cancelled = true;
    };
  }, [body.maps]);

  return maps;
}

/**
 * A planet (or moon): orbits its parent, spins on a tilted axis, and carries
 * optional clouds, rings, and an atmosphere shell. Registers itself in the
 * body registry so the camera rig can chase its live world position.
 */
export function Planet({ body, satellites = [] }: PlanetProps) {
  const orbitGroup = useRef<Group>(null);
  const meshRef = useRef<Mesh>(null);
  const cloudsRef = useRef<Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const setFocus = useSolarSystem((s) => s.setFocus);
  const focusedBodyId = useSolarSystem((s) => s.focusedBodyId);
  const quality = useSolarSystem((s) => s.quality);
  const focused = focusedBodyId === body.id;

  // LOD: big or focused bodies get more segments; low quality halves them
  const segments = useMemo(() => {
    const base = focused ? 64 : body.radius > 1.5 ? 48 : 32;
    return quality === "high" ? base : base / 2;
  }, [body.radius, focused, quality]);

  const realMaps = useRealMaps(body);
  // Earth only: align the terminator with the real world clock at mount
  const spinOffset = useMemo(
    () => (body.id === "earth" ? getRealTimeRotationOffset(body, sim.time) : 0),
    [body]
  );

  const texture = useMemo(() => createBodyTexture(body), [body]);
  const bumpTexture = useMemo(
    () => (body.hasCraters ? createBumpTexture(body) : null),
    [body]
  );
  const cloudTexture = useMemo(
    () => (body.hasClouds ? createCloudTexture() : null),
    [body.hasClouds]
  );

  // Moons appear only while this planet (or one of its moons) is focused
  const moonsVisible =
    focused || satellites.some((m) => m.id === focusedBodyId);

  useEffect(() => {
    const group = orbitGroup.current;
    if (group) bodyRegistry.set(body.id, group);
    return () => {
      bodyRegistry.delete(body.id);
      texture.dispose();
      bumpTexture?.dispose();
      cloudTexture?.dispose();
    };
  }, [body.id, texture, bumpTexture, cloudTexture]);

  useFrame(() => {
    const t = sim.time;
    if (orbitGroup.current) {
      orbitGroup.current.position.copy(getOrbitPosition(body, t));
    }
    if (meshRef.current) {
      meshRef.current.rotation.y = getRotationAngle(body, t) + spinOffset;
    }
    if (cloudsRef.current) {
      // Clouds drift slightly faster than the surface below
      cloudsRef.current.rotation.y =
        getRotationAngle(body, t) * 1.15 + spinOffset;
    }
  });

  return (
    <group ref={orbitGroup}>
      {/* Axial tilt applied to the spin assembly, not the orbit */}
      <group rotation-z={MathUtils.degToRad(body.axialTiltDeg)}>
        <mesh
          ref={meshRef}
          onClick={(e) => {
            e.stopPropagation();
            setFocus(body.id);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = "auto";
          }}
        >
          <sphereGeometry args={[body.radius, segments, segments]} />
          {/* key forces a shader recompile when the real maps arrive —
              swapping emissive/normal maps onto a live material silently
              fails because the defines were baked without them */}
          <meshStandardMaterial
            key={realMaps ? "real" : "procedural"}
            map={realMaps?.day ?? texture}
            normalMap={realMaps?.normal}
            bumpMap={realMaps ? undefined : bumpTexture ?? undefined}
            bumpScale={!realMaps && bumpTexture ? 1.2 : 0}
            roughness={0.85}
            metalness={0.05}
            // City lights glow through on the night side
            emissiveMap={realMaps?.night}
            emissive={
              hovered && !focused
                ? "#22d3ee"
                : realMaps?.night
                  ? "#ffdfa8"
                  : "#000000"
            }
            emissiveIntensity={
              hovered && !focused ? 0.2 : realMaps?.night ? 0.55 : 0
            }
          />
        </mesh>

        {(realMaps?.clouds || cloudTexture) && (
          <mesh ref={cloudsRef} scale={1.015}>
            <sphereGeometry args={[body.radius, segments, segments]} />
            {/* Real cloud maps are white-on-black JPGs: brightness drives
                transparency via alphaMap. Procedural fallback is a normal
                transparent color map. */}
            {realMaps?.clouds ? (
              <meshStandardMaterial
                key="real-alpha"
                color="#ffffff"
                alphaMap={realMaps.clouds}
                transparent
                opacity={0.9}
                depthWrite={false}
              />
            ) : (
              <meshStandardMaterial
                key="procedural"
                map={cloudTexture}
                transparent
                opacity={0.45}
                depthWrite={false}
              />
            )}
          </mesh>
        )}

        {body.hasRings && (
          <SaturnRings
            innerRadius={body.radius * 1.4}
            outerRadius={body.radius * 2.3}
          />
        )}
      </group>

      {body.atmosphereColor && (
        <Atmosphere radius={body.radius} color={body.atmosphereColor} />
      )}

      {/* Hover label */}
      {hovered && !focused && (
        <Html center distanceFactor={30} style={{ pointerEvents: "none" }}>
          <div className="whitespace-nowrap rounded-md border border-cyan-400/40 bg-space-900/80 px-2 py-0.5 font-display text-[10px] tracking-widest text-cyan-200 backdrop-blur-sm">
            {body.name.toUpperCase()}
          </div>
        </Html>
      )}

      {/* Moons orbit the planet's moving frame — shown only on focus so the
          wide view stays clean and cheap */}
      {moonsVisible &&
        satellites.map((moon) => <Planet key={moon.id} body={moon} />)}
      {moonsVisible &&
        body.minorMoons?.map((moon, i) => (
          <MinorMoon key={moon.name} moon={moon} index={i} />
        ))}
    </group>
  );
}
