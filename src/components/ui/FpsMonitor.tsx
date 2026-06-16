import { useFps } from "../../hooks/useFps";
import { useSolarSystem } from "../../store/useSolarSystem";

/** Small FPS + quality readout, toggled from the control bar */
export function FpsMonitor() {
  const showFps = useSolarSystem((s) => s.showFps);
  const quality = useSolarSystem((s) => s.quality);
  const fps = useFps();

  if (!showFps) return null;

  const color =
    fps >= 50 ? "text-emerald-400" : fps >= 30 ? "text-amber-400" : "text-rose-400";

  return (
    <div className="glass pointer-events-none absolute left-4 top-20 z-10 px-3 py-1.5 font-mono text-xs">
      <span className={color}>{fps} FPS</span>
      <span className="ml-2 text-slate-400">· {quality.toUpperCase()}</span>
    </div>
  );
}
