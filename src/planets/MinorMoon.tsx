import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { Group } from "three";
import type { MinorMoonData } from "../data/planets";
import { sim } from "../utils/simulation";
import { OrbitPath } from "./OrbitPath";

interface MinorMoonProps {
  moon: MinorMoonData;
  /** Used to spread starting phases so moons don't line up */
  index: number;
}

/**
 * A planet's major moon, revealed when the planet is focused. Orbits inside
 * the parent's moving group with a real period; hover shows its name.
 */
export function MinorMoon({ moon, index }: MinorMoonProps) {
  const ref = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(() => {
    const angle =
      index * 2.1 + (sim.time / moon.orbitalPeriodDays) * Math.PI * 2;
    ref.current?.position.set(
      Math.cos(angle) * moon.orbitRadius,
      0,
      Math.sin(angle) * moon.orbitRadius
    );
  });

  return (
    <>
      <OrbitPath radius={moon.orbitRadius} />
      <group ref={ref}>
        <mesh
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
          <sphereGeometry args={[moon.radius, 20, 20]} />
          {/* Faint self-glow keeps moons findable on their night side */}
          <meshStandardMaterial
            color={moon.color}
            roughness={0.95}
            emissive={hovered ? "#22d3ee" : moon.color}
            emissiveIntensity={hovered ? 0.35 : 0.15}
          />
        </mesh>
        {hovered && (
          <Html center distanceFactor={16} style={{ pointerEvents: "none" }}>
            <div className="whitespace-nowrap rounded-md border border-cyan-400/40 bg-space-900/80 px-2 py-0.5 font-display text-[10px] tracking-widest text-cyan-200 backdrop-blur-sm">
              {moon.name.toUpperCase()}
            </div>
          </Html>
        )}
      </group>
    </>
  );
}
