import { useEffect, useRef } from "react";
import { PLANETS } from "../../data/planets";
import { useSolarSystem } from "../../store/useSolarSystem";
import { getOrbitPosition, sim } from "../../utils/simulation";
import { camState } from "../CameraRig";
import { Vector3 } from "three";

const SIZE = 148;
const SCALE = (SIZE / 2 - 8) / 80; // world units → minimap px (outermost orbit ≈ 72)

const _pos = new Vector3();

/**
 * Top-down overview of the system drawn on a 2D canvas at ~30 fps,
 * outside the React render loop. Shows orbits, live planet positions,
 * the focused planet (cyan ring) and the camera location (triangle).
 */
export function MiniMap() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let raf = 0;
    let last = 0;
    const cx = SIZE / 2;

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 33) return; // ~30 fps is plenty for a map
      last = now;

      const { focusedBodyId } = useSolarSystem.getState();
      ctx.clearRect(0, 0, SIZE, SIZE);

      // Orbits
      ctx.strokeStyle = "rgba(80,110,180,0.35)";
      ctx.lineWidth = 0.5;
      for (const p of PLANETS) {
        ctx.beginPath();
        ctx.arc(cx, cx, p.orbitRadius * SCALE, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Sun
      ctx.fillStyle = "#fbbf24";
      ctx.shadowColor = "#fbbf24";
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(cx, cx, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Planets
      for (const p of PLANETS) {
        getOrbitPosition(p, sim.time, _pos);
        const x = cx + _pos.x * SCALE;
        const y = cx + _pos.z * SCALE;
        ctx.fillStyle = p.colors[0];
        ctx.beginPath();
        ctx.arc(x, y, Math.max(1.5, p.radius * 0.8), 0, Math.PI * 2);
        ctx.fill();
        if (focusedBodyId === p.id) {
          ctx.strokeStyle = "#22d3ee";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(x, y, Math.max(1.5, p.radius * 0.8) + 3, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Camera location marker
      const camX = cx + camState.x * SCALE;
      const camY = cx + camState.z * SCALE;
      if (camX > 0 && camX < SIZE && camY > 0 && camY < SIZE) {
        ctx.fillStyle = "#a855f7";
        ctx.beginPath();
        ctx.moveTo(camX, camY - 4);
        ctx.lineTo(camX - 3.5, camY + 3);
        ctx.lineTo(camX + 3.5, camY + 3);
        ctx.closePath();
        ctx.fill();
      }
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="glass pointer-events-none absolute bottom-4 right-4 z-10 hidden p-2 md:block">
      <p className="mb-1 text-center font-display text-[9px] tracking-[0.3em] text-slate-400">
        SYSTEM MAP
      </p>
      <canvas ref={canvasRef} width={SIZE} height={SIZE} />
    </div>
  );
}
