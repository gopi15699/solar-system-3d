import { AnimatePresence, motion } from "framer-motion";
import { useSolarSystem } from "../../store/useSolarSystem";

/** Full-screen splash shown until the 3D scene reports ready */
export function LoadingScreen() {
  const ready = useSolarSystem((s) => s.ready);

  return (
    <AnimatePresence>
      {!ready && (
        <motion.div
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-space-950"
        >
          {/* Pulsing "sun" loader */}
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="mb-8 h-20 w-20 rounded-full bg-gradient-to-br from-amber-200 via-amber-400 to-orange-600 shadow-[0_0_80px_30px_rgba(251,191,36,0.35)]"
          />
          <h1 className="neon-text mb-2 font-display text-2xl tracking-[0.3em]">
            SOLAR SYSTEM
          </h1>
          <motion.p
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            className="text-xs tracking-[0.4em] text-cyan-300"
          >
            INITIALIZING ORBITS…
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
