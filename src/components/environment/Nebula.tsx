import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Points,
  PointsMaterial,
} from "three";
import { useSolarSystem } from "../../store/useSolarSystem";
import { createSoftParticleTexture } from "../../utils/textures";

const NEBULA_COLORS = ["#7c3aed", "#4f46e5", "#0ea5e9", "#be185d"];

/** Box–Muller: gaussian falloff makes clusters read as gas, not rectangles */
function gaussian(): number {
  const u = Math.max(Math.random(), 1e-9);
  const v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/**
 * Distant nebula haze + near-field space dust as additive point clouds.
 * Every particle uses a feathered radial-gradient sprite — raw points
 * would render as hard squares. The nebula shell rotates imperceptibly.
 */
export function Nebula() {
  const quality = useSolarSystem((s) => s.quality);
  const nebulaRef = useRef<Points>(null);

  const softTexture = useMemo(() => createSoftParticleTexture(), []);

  const [nebula, dust] = useMemo(() => {
    const nebulaCount = quality === "high" ? 1200 : 450;
    const dustCount = quality === "high" ? 800 : 300;

    // Nebula: a few gaussian gas clouds on a far shell
    const nPos: number[] = [];
    const nCol: number[] = [];
    const color = new Color();
    const clusterCount = 5;
    const centers: [number, number, number][] = [];
    for (let c = 0; c < clusterCount; c++) {
      const a = (c / clusterCount) * Math.PI * 2 + Math.random();
      const r = 240 + Math.random() * 60;
      centers.push([Math.cos(a) * r, (Math.random() - 0.5) * 120, Math.sin(a) * r]);
    }
    for (let i = 0; i < nebulaCount; i++) {
      const [cx, cy, cz] = centers[i % clusterCount];
      nPos.push(cx + gaussian() * 38, cy + gaussian() * 22, cz + gaussian() * 38);
      color.set(NEBULA_COLORS[i % NEBULA_COLORS.length]);
      // Slight per-particle brightness variation
      const f = 0.6 + Math.random() * 0.4;
      nCol.push(color.r * f, color.g * f, color.b * f);
    }
    const nebulaGeo = new BufferGeometry();
    nebulaGeo.setAttribute("position", new Float32BufferAttribute(nPos, 3));
    nebulaGeo.setAttribute("color", new Float32BufferAttribute(nCol, 3));

    // Dust: faint specks drifting near the ecliptic plane
    const dPos: number[] = [];
    for (let i = 0; i < dustCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 8 + Math.random() * 85;
      dPos.push(Math.cos(a) * r, (Math.random() - 0.5) * 6, Math.sin(a) * r);
    }
    const dustGeo = new BufferGeometry();
    dustGeo.setAttribute("position", new Float32BufferAttribute(dPos, 3));

    return [nebulaGeo, dustGeo];
  }, [quality]);

  const nebulaMat = useMemo(
    () =>
      new PointsMaterial({
        size: 26,
        map: softTexture,
        vertexColors: true,
        transparent: true,
        opacity: 0.045,
        blending: AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      }),
    [softTexture]
  );
  const dustMat = useMemo(
    () =>
      new PointsMaterial({
        size: 0.35,
        map: softTexture,
        color: "#8ea2c9",
        transparent: true,
        opacity: 0.35,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
    [softTexture]
  );

  useEffect(() => {
    return () => {
      softTexture.dispose();
      nebulaMat.dispose();
      dustMat.dispose();
    };
  }, [softTexture, nebulaMat, dustMat]);

  useFrame((_, delta) => {
    if (nebulaRef.current) nebulaRef.current.rotation.y += delta * 0.004;
  });

  return (
    <>
      <points ref={nebulaRef} geometry={nebula} material={nebulaMat} />
      <points geometry={dust} material={dustMat} />
    </>
  );
}
