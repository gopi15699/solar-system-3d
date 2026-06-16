import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import {
  Color,
  EquirectangularReflectionMapping,
  SRGBColorSpace,
  Texture,
  TextureLoader,
} from "three";

const MILKY_WAY_URL = "/textures/8k_stars_milky_way.jpg";

/**
 * Real Milky Way panorama as the scene background (equirectangular sky
 * sphere). Loaded async — until it arrives (or if it fails) the scene
 * keeps its plain deep-space color, so nothing blocks first render.
 */
export function MilkyWay() {
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    scene.background = new Color("#02030a");
    let disposed = false;
    new TextureLoader().load(
      MILKY_WAY_URL,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.mapping = EquirectangularReflectionMapping;
        tex.colorSpace = SRGBColorSpace;
        scene.background = tex;
        // Dimmed so the galaxy reads as distant backdrop, not wallpaper
        scene.backgroundIntensity = 0.22;
      },
      undefined,
      () => {
        /* keep the flat color */
      }
    );
    return () => {
      disposed = true;
      if (scene.background instanceof Texture) scene.background.dispose();
      scene.background = new Color("#02030a");
    };
  }, [scene]);

  return null;
}
