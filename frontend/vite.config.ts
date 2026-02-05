import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: "./", // Use relative paths for VS Code extension compatibility
  build: {
    outDir: "dist",
    assetsDir: "assets",
    sourcemap: false,
  },
});
