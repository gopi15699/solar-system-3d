import { motion } from "framer-motion";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { SolarSystemScene } from "./scenes/SolarSystemScene";
import { InfoPanel } from "./components/ui/InfoPanel";
import { ControlBar } from "./components/ui/ControlBar";
import { SearchBar } from "./components/ui/SearchBar";
import { MiniMap } from "./components/ui/MiniMap";
import { EducationPanel } from "./components/ui/EducationPanel";
import { TourOverlay } from "./components/ui/TourOverlay";
import { LoadingScreen } from "./components/ui/LoadingScreen";
import { FpsMonitor } from "./components/ui/FpsMonitor";
import { useSolarSystem } from "./store/useSolarSystem";

export default function App() {
  const ready = useSolarSystem((s) => s.ready);

  return (
    <ErrorBoundary>
      <div className="relative h-full w-full select-none overflow-hidden bg-space-950">
        {/* 3D layer */}
        <SolarSystemScene />

        {/* UI overlay layer (pointer-events disabled except on widgets) */}
        <div className="pointer-events-none absolute inset-0 z-10">
          <motion.header
            initial={{ y: -40, opacity: 0 }}
            animate={ready ? { y: 0, opacity: 1 } : {}}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="absolute left-0 right-0 top-0 flex items-center justify-between gap-3 px-4 py-3 sm:px-6"
          >
            <h1 className="neon-text font-display text-sm font-semibold tracking-[0.35em] text-white sm:text-lg">
              SOLAR<span className="text-neon-cyan">SYSTEM</span>
              <span className="ml-2 hidden text-[10px] tracking-[0.2em] text-purple-300 sm:inline">
                3D EXPLORER
              </span>
            </h1>
            <SearchBar />
          </motion.header>

          <FpsMonitor />
          <InfoPanel />
          <EducationPanel />
          <TourOverlay />
          <MiniMap />
          <ControlBar />
        </div>

        <LoadingScreen />
      </div>
    </ErrorBoundary>
  );
}
