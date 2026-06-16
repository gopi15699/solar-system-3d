import { useSolarSystem } from "../../store/useSolarSystem";

const SPEEDS = [1, 10, 100];

/** Bottom control bar: time controls, camera controls, mode toggles */
export function ControlBar() {
  const {
    paused,
    speed,
    reversed,
    autoRotate,
    showEducation,
    showFps,
    tourActive,
    setPaused,
    setSpeed,
    setReversed,
    setAutoRotate,
    resetCamera,
    setShowEducation,
    setShowFps,
    startTour,
    stopTour,
  } = useSolarSystem();

  return (
    <div className="glass pointer-events-auto absolute bottom-4 left-1/2 z-20 flex max-w-[calc(100vw-1rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 px-3 py-2 sm:gap-2">
      <button
        className={`glass-btn ${paused ? "glass-btn-active" : ""}`}
        onClick={() => setPaused(!paused)}
        title={paused ? "Resume simulation" : "Pause simulation"}
      >
        {paused ? "▶ Play" : "⏸ Pause"}
      </button>

      <button
        className={`glass-btn ${reversed ? "glass-btn-active" : ""}`}
        onClick={() => setReversed(!reversed)}
        title="Reverse time"
      >
        ⏪ Rev
      </button>

      <div className="mx-1 h-5 w-px bg-cyan-400/20" />

      {SPEEDS.map((s) => (
        <button
          key={s}
          className={`glass-btn ${speed === s ? "glass-btn-active" : ""}`}
          onClick={() => setSpeed(s)}
          title={`${s}× simulation speed`}
        >
          {s}×
        </button>
      ))}

      <div className="mx-1 h-5 w-px bg-cyan-400/20" />

      <button className="glass-btn" onClick={resetCamera} title="Reset camera to home view">
        ⌂ Reset
      </button>
      <button
        className={`glass-btn ${autoRotate ? "glass-btn-active" : ""}`}
        onClick={() => setAutoRotate(!autoRotate)}
        title="Slowly orbit the camera automatically"
      >
        ⟳ Auto
      </button>

      <div className="mx-1 hidden h-5 w-px bg-cyan-400/20 sm:block" />

      <button
        className={`glass-btn ${tourActive ? "glass-btn-active" : ""}`}
        onClick={() => (tourActive ? stopTour() : startTour())}
        title="Guided tour of the solar system"
      >
        ✦ Tour
      </button>
      <button
        className={`glass-btn ${showEducation ? "glass-btn-active" : ""}`}
        onClick={() => setShowEducation(!showEducation)}
        title="Learning panel"
      >
        ☰ Learn
      </button>
      <button
        className={`glass-btn hidden sm:block ${showFps ? "glass-btn-active" : ""}`}
        onClick={() => setShowFps(!showFps)}
        title="Toggle FPS monitor"
      >
        FPS
      </button>
    </div>
  );
}
