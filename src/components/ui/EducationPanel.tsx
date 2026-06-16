import { AnimatePresence, motion } from "framer-motion";
import { BODIES, PLANETS, SUN } from "../../data/planets";
import { useSolarSystem } from "../../store/useSolarSystem";

const EARTH = PLANETS.find((p) => p.id === "earth")!;

/** Left-hand learning sidebar: overview, size/distance comparisons, fact cards */
export function EducationPanel() {
  const showEducation = useSolarSystem((s) => s.showEducation);
  const setShowEducation = useSolarSystem((s) => s.setShowEducation);
  const setFocus = useSolarSystem((s) => s.setFocus);

  return (
    <AnimatePresence>
      {showEducation && (
        <motion.aside
          initial={{ x: -380, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -380, opacity: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 28 }}
          className="glass pointer-events-auto absolute bottom-20 left-4 top-20 z-20 w-[320px] max-w-[calc(100vw-2rem)] overflow-y-auto p-5"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="neon-text font-display text-lg tracking-wider">
              LEARN
            </h2>
            <button
              onClick={() => setShowEducation(false)}
              className="glass-btn !px-2 !py-1"
              aria-label="Close learning panel"
            >
              ✕
            </button>
          </div>

          <section className="mb-5">
            <h3 className="mb-2 font-display text-xs tracking-[0.2em] text-neon-gold">
              OUR SOLAR SYSTEM
            </h3>
            <p className="text-xs leading-relaxed text-slate-300">
              Born 4.6 billion years ago from a collapsing cloud of gas and
              dust, the solar system is the Sun plus everything bound to it by
              gravity: 8 planets, 5 dwarf planets, 290+ moons, and over a
              million asteroids and comets. {SUN.facts[0]}
            </p>
          </section>

          <section className="mb-5">
            <h3 className="mb-2 font-display text-xs tracking-[0.2em] text-neon-gold">
              SIZE vs EARTH
            </h3>
            <div className="space-y-1.5">
              {PLANETS.map((p) => {
                const ratio = p.diameterKm / EARTH.diameterKm;
                return (
                  <div key={p.id} className="flex items-center gap-2 text-[11px]">
                    <span className="w-14 shrink-0 text-slate-400">{p.name}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-space-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-purple-500"
                        style={{ width: `${Math.min(100, ratio * 8.9)}%` }}
                      />
                    </div>
                    <span className="w-12 shrink-0 text-right text-cyan-200">
                      {ratio.toFixed(2)}×
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="mb-5">
            <h3 className="mb-2 font-display text-xs tracking-[0.2em] text-neon-gold">
              DISTANCE FROM SUN
            </h3>
            <div className="space-y-1.5">
              {PLANETS.map((p) => (
                <div key={p.id} className="flex items-center gap-2 text-[11px]">
                  <span className="w-14 shrink-0 text-slate-400">{p.name}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-space-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-500"
                      style={{
                        width: `${(p.distanceFromSunKm / 4_495_000_000) * 100}%`,
                      }}
                    />
                  </div>
                  <span className="w-16 shrink-0 text-right text-cyan-200">
                    {(p.distanceFromSunKm / 1_000_000).toFixed(0)}M km
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="mb-2 font-display text-xs tracking-[0.2em] text-neon-gold">
              EXPLORE
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {BODIES.map((b) => (
                <button
                  key={b.id}
                  onClick={() => setFocus(b.id)}
                  className="glass-btn !rounded-xl !py-2 text-left"
                >
                  <span className="block font-display text-[11px] text-cyan-200">
                    {b.name}
                  </span>
                  <span className="block truncate text-[10px] text-slate-400">
                    {b.facts[0]}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
