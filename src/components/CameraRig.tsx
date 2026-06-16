import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MathUtils, Vector3 } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import gsap from "gsap";
import { useSolarSystem } from "../store/useSolarSystem";
import {
  bodyRegistry,
  dampFactor,
  DEFAULT_CAMERA,
} from "../utils/simulation";
import { getBody, MOON } from "../data/planets";

const _target = new Vector3();
const _desired = new Vector3();
const _dir = new Vector3();
const _sunDir = new Vector3();

/** Camera position exposed to the minimap without triggering React renders */
export const camState = { x: 0, z: 0 };

/**
 * Drives all camera motion:
 *  - cinematic GSAP fly-in on load
 *  - exponential-damped chase of the focused body (smooth even while it orbits)
 *  - GSAP reset-to-home when the user clicks Reset
 */
export function CameraRig() {
  const camera = useThree((s) => s.camera);
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null;
  const focusedBodyId = useSolarSystem((s) => s.focusedBodyId);
  const resetSignal = useSolarSystem((s) => s.resetSignal);
  const ready = useSolarSystem((s) => s.ready);
  const introDone = useRef(false);

  // Intro fly-in: start far out, sweep down to the home view
  useEffect(() => {
    if (!ready || introDone.current) return;
    introDone.current = true;
    camera.position.set(0, 140, 260);
    gsap.to(camera.position, {
      x: DEFAULT_CAMERA.x,
      y: DEFAULT_CAMERA.y,
      z: DEFAULT_CAMERA.z,
      duration: 3.2,
      ease: "power3.inOut",
    });
  }, [ready, camera]);

  // Reset camera home when requested
  useEffect(() => {
    if (resetSignal === 0 || !controls) return;
    gsap.to(camera.position, {
      x: DEFAULT_CAMERA.x,
      y: DEFAULT_CAMERA.y,
      z: DEFAULT_CAMERA.z,
      duration: 1.6,
      ease: "power2.inOut",
    });
    gsap.to(controls.target, {
      x: 0,
      y: 0,
      z: 0,
      duration: 1.6,
      ease: "power2.inOut",
    });
  }, [resetSignal, camera, controls]);

  useFrame((_, delta) => {
    camState.x = camera.position.x;
    camState.z = camera.position.z;
    if (!controls || !focusedBodyId) return;

    const obj = bodyRegistry.get(focusedBodyId);
    const body = getBody(focusedBodyId);
    if (!obj || !body) return;

    obj.getWorldPosition(_target);

    // Approach mostly from the sunlit side — landing on the night side
    // shows a black disc, which reads as a bug, not a planet. Blend the
    // current view direction toward the planet→Sun direction, and clamp
    // the vertical component so we settle near the equator (planets read
    // far better side-on than pole-on).
    _dir.copy(camera.position).sub(_target);
    if (_dir.lengthSq() < 1e-6) _dir.set(0, 0.5, 1);
    _dir.normalize();
    if (_target.lengthSq() > 1) {
      _sunDir.copy(_target).multiplyScalar(-1).normalize(); // toward the Sun
      _dir.lerp(_sunDir, 0.85).normalize();
    }
    _dir.y = MathUtils.clamp(_dir.y, -0.3, 0.3);
    _dir.normalize();
    // Close-up view: near enough to fill the frame with surface detail,
    // but backed off far enough that the outermost moon orbit stays in shot
    const moonExtent = Math.max(
      0,
      ...(body.minorMoons?.map((m) => m.orbitRadius) ?? [0]),
      body.id === "earth" ? MOON.orbitRadius : 0
    );
    const viewDistance = Math.max(
      body.radius * 3.1,
      body.radius + 1.4,
      moonExtent * 2.2
    );
    _desired.copy(_target).addScaledVector(_dir, viewDistance);
    _desired.y += body.radius * 0.2; // slight elevation for a nicer angle

    const k = dampFactor(3.2, delta);
    camera.position.lerp(_desired, k);
    controls.target.lerp(_target, dampFactor(5, delta));
  });

  return null;
}
