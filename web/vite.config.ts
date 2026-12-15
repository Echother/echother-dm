import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// El panel se compila dentro de pb_public: PocketBase lo sirve tal cual.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: "./",
  build: { outDir: "../pb_public", emptyOutDir: true },
  server: { proxy: { "/api": "http://127.0.0.1:8090", "/_": "http://127.0.0.1:8090" } },
});
