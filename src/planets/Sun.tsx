import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, Group, ShaderMaterial } from "three";
import { SUN } from "../data/planets";
import { sunFragmentShader, sunVertexShader } from "../shaders/sun";
import { createGlowTexture } from "../utils/textures";
import { bodyRegistry, getRotationAngle, sim } from "../utils/simulation";
import { useSolarSystem } from "../store/useSolarSystem";

/**
 * The Sun: animated plasma shader, point light source for the whole system,
 * and a billboard glow sprite that reads as a lens-flare halo under bloom.
 */
export function Sun() {
  const groupRef = useRef<Group>(null);
  const setFocus = useSolarSystem((s) => s.setFocus);
  const quality = useSolarSystem((s) => s.quality);
  const segments = quality === "high" ? 64 : 32;

  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: sunVertexShader,
        fragmentShader: sunFragmentShader,
      }),
    []
  );
  const glowTexture = useMemo(() => createGlowTexture(), []);

  useEffect(() => {
    const group = groupRef.current;
    if (group) bodyRegistry.set(SUN.id, group);
    return () => {
      bodyRegistry.delete(SUN.id);
      material.dispose();
      glowTexture.dispose();
    };
  }, [material, glowTexture]);

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y = getRotationAngle(SUN, sim.time);
    }
  });

  return (
    <group ref={groupRef}>
      <mesh
        material={material}
        onClick={(e) => {
          e.stopPropagation();
          setFocus(SUN.id);
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "auto")}
      >
        <sphereGeometry args={[SUN.radius, segments, segments]} />
      </mesh>

      {/* Halo sprite — cheap lens-flare / god-ray impression amplified by bloom */}
      <sprite scale={[SUN.radius * 5, SUN.radius * 5, 1]}>
        <spriteMaterial
          map={glowTexture}
          transparent
          opacity={0.7}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </sprite>

      {/* The Sun lights everything. decay 0 = no distance falloff: with our
          compressed orbit scale, physical inverse-square would nuke Mercury
          and Earth to pure white while leaving Neptune black. Every planet
          gets the same exposure; the terminator still comes from geometry.
          No castShadow: a shadow-casting point light re-renders the scene
          6× per frame (cubemap) and tanks FPS. */}
      <pointLight intensity={2.1} distance={0} decay={0} color="#fff3d6" />
      {/* Faint warm fill so planet night sides aren't pitch black */}
      <ambientLight intensity={0.08} color="#8899ff" />
    </group>
  );
}
