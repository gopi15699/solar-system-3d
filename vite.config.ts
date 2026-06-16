import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Bind to all interfaces so the app is reachable from other devices
  // on the network (phone, tablet) at http://<this-machine's-ip>:5173
  server: {
    host: true,
    port: 5173,
    // Permit tunneled access (any ngrok subdomain)
    allowedHosts: [".ngrok-free.app"],
  },
  preview: {
    host: true,
    port: 4173,
    allowedHosts: [".ngrok-free.app"],
  },
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ["three"],
          r3f: ["@react-three/fiber", "@react-three/drei", "@react-three/postprocessing"],
          ui: ["framer-motion", "gsap", "zustand"],
        },
      },
    },
  },
});
