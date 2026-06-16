import { Object3D, Vector3 } from "three";
import type { BodyData } from "../data/planets";

/**
 * Mutable simulation clock, kept outside React state so that advancing it
 * every frame never triggers re-renders. Unit: simulated Earth days.
 */
export const sim = { time: 0 };

/**
 * Simulated days per real second at 1× speed. Tuned so Earth spins once
 * every ~10 s — fast enough to see, slow enough to watch. Orbits are
 * correspondingly stately at 1×; that's what the 10×/100× buttons are for.
 */
export const DAYS_PER_SECOND = 0.1;

/** Default camera home position (slightly above the ecliptic) */
export const DEFAULT_CAMERA = new Vector3(0, 38, 95);

/**
 * Live registry of body id → Object3D so the camera rig (and minimap) can
 * read true world positions, including moons nested inside planet groups.
 */
export const bodyRegistry = new Map<string, Object3D>();

/** Position of a body on its (circular) orbit at simulation time t */
export function getOrbitPosition(body: BodyData, t: number, out = new Vector3()): Vector3 {
  if (body.orbitRadius === 0) return out.set(0, 0, 0);
  const angle = body.orbitPhase + (t / body.orbitalPeriodDays) * Math.PI * 2;
  return out.set(Math.cos(angle) * body.orbitRadius, 0, Math.sin(angle) * body.orbitRadius);
}

/**
 * Axis-spin angle of a body at simulation time t (negative period =
 * retrograde). True ratio to the orbital motion — this is what keeps the
 * day/night terminator consistent with the orbit (and with the real world
 * after the live-sync offset is applied). Spin speed is made watchable by
 * slowing the whole clock (DAYS_PER_SECOND), not the spin alone.
 */
export function getRotationAngle(body: BodyData, t: number): number {
  return ((t * 24) / body.rotationPeriodHours) * Math.PI * 2;
}

/** Frame-rate independent exponential smoothing factor */
export function dampFactor(lambda: number, delta: number): number {
  return 1 - Math.exp(-lambda * delta);
}

/**
 * Live-sync spin offset for Earth: aligns the day/night terminator with the
 * real world at app start, so the user's part of the globe is lit exactly as
 * it is outside their window right now.
 *
 * Derivation: the subsolar longitude is (12 − UTC hours) × 15°. In scene
 * space the Sun sits at the origin, Earth at orbit angle θ, so we solve for
 * the mesh Y-rotation that points that longitude at the Sun (taking into
 * account that SphereGeometry's u=0 seam faces −X and equirect maps start
 * at 180°W). Computed against the simulation state at time t, so alignment
 * is exact at the moment of mounting regardless of the clock's value.
 *
 * Because spin and orbit run at their true ratio, the alignment then
 * *stays* truthful as the simulation advances — it simply fast-forwards
 * the real Earth.
 */
export function getRealTimeRotationOffset(body: BodyData, t: number): number {
  const now = new Date();
  const utcHours =
    now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;
  const subsolarLon = ((12 - utcHours) * 15 * Math.PI) / 180;
  const orbitAngle =
    body.orbitPhase + (t / body.orbitalPeriodDays) * Math.PI * 2;
  return -(subsolarLon + Math.PI) - orbitAngle - getRotationAngle(body, t);
}
