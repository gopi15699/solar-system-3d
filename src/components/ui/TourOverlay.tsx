import { AnimatePresence, motion } from "framer-motion";
import { BODIES } from "../../data/planets";
import { useSolarSystem } from "../../store/useSolarSystem";

/** Guided-tour narration card with next / previous navigation */
export function TourOverlay() {
  const tourActive = useSolarSystem((s) => s.tourActive);
  const tourIndex = useSolarSystem((s) => s.tourIndex);
  const tourStep = useSolarSystem((s) => s.tourStep);
  const stopTour = useSolarSystem((s) => s.stopTour);
  const body = BODIES[tourIndex];

  return (
    <AnimatePresence>
      {tourActive && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          className="glass pointer-events-auto absolute bottom-20 left-1/2 z-20 w-[420px] max-w-[calc(100vw-2rem)] -translate-x-1/2 p-5 text-center"
        >
          <p className="mb-1 font-display text-[10px] tracking-[0.35em] text-purple-300">
            GUIDED TOUR · {tourIndex + 1} / {BODIES.length}
          </p>
          <AnimatePresence mode="wait">
            <motion.div
              key={body.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="neon-text mb-2 font-display text-xl tracking-wider">
                {body.name}
              </h2>
              <p className="mb-4 text-sm leading-relaxed text-slate-300">
                {body.description}
              </p>
            </motion.div>
          </AnimatePresence>
          <div className="flex items-center justify-center gap-2">
            <button
              className="glass-btn"
              onClick={() => tourStep(-1)}
              disabled={tourIndex === 0}
            >
              ← Previous
            </button>
            <button className="glass-btn" onClick={stopTour}>
              End tour
            </button>
            <button
              className="glass-btn"
              onClick={() => tourStep(1)}
              disabled={tourIndex === BODIES.length - 1}
            >
              Next →
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
