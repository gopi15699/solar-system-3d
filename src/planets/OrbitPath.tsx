import { useEffect, useMemo } from "react";
import {
  BufferGeometry,
  Float32BufferAttribute,
  Line,
  LineBasicMaterial,
} from "three";

interface OrbitPathProps {
  radius: number;
  /** Highlight the orbit of the focused planet */
  highlighted?: boolean;
}

/**
 * Thin circular guide line marking a planet's orbital path.
 * Built imperatively because lowercase <line> in JSX collides with the
 * SVG line element under TypeScript strict mode.
 */
export function OrbitPath({ radius, highlighted = false }: OrbitPathProps) {
  const line = useMemo(() => {
    const segments = 128;
    const positions: number[] = [];
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      positions.push(Math.cos(a) * radius, 0, Math.sin(a) * radius);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    const material = new LineBasicMaterial({ transparent: true });
    return new Line(geometry, material);
  }, [radius]);

  useEffect(() => {
    const mat = line.material as LineBasicMaterial;
    mat.color.set(highlighted ? "#22d3ee" : "#3b4a7a");
    mat.opacity = highlighted ? 0.8 : 0.35;
  }, [line, highlighted]);

  useEffect(() => {
    return () => {
      line.geometry.dispose();
      (line.material as LineBasicMaterial).dispose();
    };
  }, [line]);

  return <primitive object={line} />;
}
