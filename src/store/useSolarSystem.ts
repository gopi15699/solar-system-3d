import { create } from "zustand";
import { BODIES } from "../data/planets";

export type Quality = "low" | "high";

interface SolarSystemState {
  /** Simulation */
  paused: boolean;
  speed: number; // 1 | 10 | 100
  reversed: boolean;
  /** Camera / focus */
  focusedBodyId: string | null;
  autoRotate: boolean;
  resetSignal: number; // incremented to request a camera reset
  /** UI */
  ready: boolean;
  showEducation: boolean;
  showFps: boolean;
  /** Guided tour */
  tourActive: boolean;
  tourIndex: number;
  /** Performance */
  quality: Quality;

  setPaused: (v: boolean) => void;
  setSpeed: (v: number) => void;
  setReversed: (v: boolean) => void;
  setFocus: (id: string | null) => void;
  setAutoRotate: (v: boolean) => void;
  resetCamera: () => void;
  setReady: (v: boolean) => void;
  setShowEducation: (v: boolean) => void;
  setShowFps: (v: boolean) => void;
  startTour: () => void;
  stopTour: () => void;
  tourStep: (dir: 1 | -1) => void;
  setQuality: (q: Quality) => void;
}

export const useSolarSystem = create<SolarSystemState>((set, get) => ({
  paused: false,
  speed: 1,
  reversed: false,
  focusedBodyId: null,
  autoRotate: false,
  resetSignal: 0,
  ready: false,
  showEducation: false,
  showFps: false,
  tourActive: false,
  tourIndex: 0,
  quality: "high",

  setPaused: (paused) => set({ paused }),
  setSpeed: (speed) => set({ speed }),
  setReversed: (reversed) => set({ reversed }),
  setFocus: (focusedBodyId) => set({ focusedBodyId }),
  setAutoRotate: (autoRotate) => set({ autoRotate }),
  resetCamera: () =>
    set((s) => ({
      focusedBodyId: null,
      tourActive: false,
      resetSignal: s.resetSignal + 1,
    })),
  setReady: (ready) => set({ ready }),
  setShowEducation: (showEducation) => set({ showEducation }),
  setShowFps: (showFps) => set({ showFps }),

  startTour: () =>
    set({ tourActive: true, tourIndex: 0, focusedBodyId: BODIES[0].id }),
  stopTour: () => set({ tourActive: false, focusedBodyId: null }),
  tourStep: (dir) => {
    const next = Math.min(BODIES.length - 1, Math.max(0, get().tourIndex + dir));
    set({ tourIndex: next, focusedBodyId: BODIES[next].id });
  },
  setQuality: (quality) => set({ quality }),
}));
