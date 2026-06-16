import { AnimatePresence, motion } from "framer-motion";
import { getBody } from "../../data/planets";
import { useSolarSystem } from "../../store/useSolarSystem";

function formatKm(km: number): string {
  if (km === 0) return "—";
  if (km >= 1_000_000) return `${(km / 1_000_000).toLocaleString()} million km`;
  return `${km.toLocaleString()} km`;
}

function formatPeriod(days: number): string {
  if (days >= 365) return `${(days / 365.25).toFixed(1)} years`;
  return `${days.toFixed(1)} days`;
}

/** Slide-in panel with stats and facts for the focused body */
export function InfoPanel() {
  const focusedBodyId = useSolarSystem((s) => s.focusedBodyId);
  const tourActive = useSolarSystem((s) => s.tourActive);
  const setFocus = useSolarSystem((s) => s.setFocus);
  const body = focusedBodyId ? getBody(focusedBodyId) : undefined;

  return (
    <AnimatePresence>
      {body && !tourActive && (
        <motion.aside
          key={body.id}
          initial={{ x: 60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 60, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
          className="glass pointer-events-auto absolute right-4 top-20 z-20 w-[300px] max-w-[calc(100vw-2rem)] p-5 sm:w-[340px]"
        >
          <div className="mb-3 flex items-start justify-between">
            <div>
              <h2 className="neon-text font-display text-2xl font-semibold tracking-wider">
                {body.name}
              </h2>
              <p className="text-[11px] uppercase tracking-[0.25em] text-purple-300">
                {body.type === "star" ? "Star" : body.type === "moon" ? "Natural satellite" : "Planet"}
              </p>
            </div>
            <button
              onClick={() => setFocus(null)}
              className="glass-btn !px-2 !py-1"
              aria-label="Close info panel"
            >
              ✕
            </button>
          </div>

          <dl className="mb-4 space-y-2 text-sm">
            {[
              ["Diameter", `${body.diameterKm.toLocaleString()} km`],
              ["Distance from Sun", formatKm(body.distanceFromSunKm)],
              ["Moons", body.type === "star" ? "—" : String(body.moons)],
              ["Orbital period", body.type === "star" ? "—" : formatPeriod(body.orbitalPeriodDays)],
              ["Surface temp", body.surfaceTemp],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 border-b border-cyan-400/10 pb-1.5">
                <dt className="text-slate-400">{label}</dt>
                <dd className="text-right font-medium text-cyan-100">{value}</dd>
              </div>
            ))}
          </dl>

          <h3 className="mb-2 font-display text-xs tracking-[0.2em] text-neon-gold">
            DID YOU KNOW?
          </h3>
          <ul className="max-h-40 space-y-2 overflow-y-auto pr-1 text-xs leading-relaxed text-slate-300">
            {body.facts.map((fact) => (
              <li key={fact} className="flex gap-2">
                <span className="mt-0.5 text-cyan-400">◆</span>
                {fact}
              </li>
            ))}
          </ul>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
