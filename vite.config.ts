import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" so the build works from any path monday.com serves it under.
export default defineConfig({
  plugins: [react()],
  base: "./",
  server: { port: 8301 },
});
