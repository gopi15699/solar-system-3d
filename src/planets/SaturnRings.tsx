import { useEffect, useMemo, useState } from "react";
import {
  DoubleSide,
  RingGeometry,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector3,
} from "three";
import { createRingTexture } from "../utils/textures";

/** NASA-derived radial ring scan (2048×125 strip, x = distance from planet) */
const RING_TEXTURE_URL = "/textures/2k_saturn_ring_alpha.png";

interface SaturnRingsProps {
  innerRadius: number;
  outerRadius: number;
}

/**
 * Saturn's rings. RingGeometry UVs are planar by default, so we remap U to
 * follow the radial distance — that lets a 1-pixel-tall gradient strip
 * paint concentric bands with Cassini-style gaps.
 */
export function SaturnRings({ innerRadius, outerRadius }: SaturnRingsProps) {
  const geometry = useMemo(() => {
    const geo = new RingGeometry(innerRadius, outerRadius, 128, 1);
    const pos = geo.attributes.position;
    const v = new Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const u = (v.length() - innerRadius) / (outerRadius - innerRadius);
      geo.attributes.uv.setXY(i, u, 0.5);
    }
    return geo;
  }, [innerRadius, outerRadius]);

  const fallback = useMemo(() => createRingTexture(), []);
  const [realTexture, setRealTexture] = useState<Texture | null>(null);

  useEffect(() => {
    let cancelled = false;
    new TextureLoader().load(
      RING_TEXTURE_URL,
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.colorSpace = SRGBColorSpace;
        tex.anisotropy = 8;
        setRealTexture(tex);
      },
      undefined,
      () => {
        /* keep procedural fallback */
      }
    );
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <mesh geometry={geometry} rotation-x={-Math.PI / 2}>
      <meshStandardMaterial
        key={realTexture ? "real" : "procedural"}
        map={realTexture ?? fallback}
        transparent
        side={DoubleSide}
        roughness={0.9}
        depthWrite={false}
      />
    </mesh>
  );
}
