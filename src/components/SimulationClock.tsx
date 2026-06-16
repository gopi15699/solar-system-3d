import { useFrame } from "@react-three/fiber";
import { useSolarSystem } from "../store/useSolarSystem";
import { DAYS_PER_SECOND, sim } from "../utils/simulation";

/**
 * Advances the global simulation clock each frame, respecting
 * pause / speed multiplier / reverse. Reads the store imperatively
 * so changing speed never re-renders the 3D tree.
 */
export function SimulationClock() {
  useFrame((_, delta) => {
    const { paused, speed, reversed } = useSolarSystem.getState();
    if (paused) return;
    sim.time += delta * DAYS_PER_SECOND * speed * (reversed ? -1 : 1);
  });
  return null;
}
