import { useMemo } from "react";
import { AdditiveBlending, BackSide, Color, ShaderMaterial } from "three";
import {
  atmosphereFragmentShader,
  atmosphereVertexShader,
} from "../shaders/atmosphere";

interface AtmosphereProps {
  radius: number;
  color: string;
  intensity?: number;
}

/** Glowing fresnel shell that fakes atmospheric scattering around a planet */
export function Atmosphere({ radius, color, intensity = 0.55 }: AtmosphereProps) {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uColor: { value: new Color(color) },
          uIntensity: { value: intensity },
        },
        vertexShader: atmosphereVertexShader,
        fragmentShader: atmosphereFragmentShader,
        transparent: true,
        side: BackSide,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
    [color, intensity]
  );

  return (
    <mesh material={material} scale={1.07}>
      <sphereGeometry args={[radius, 32, 32]} />
    </mesh>
  );
}
