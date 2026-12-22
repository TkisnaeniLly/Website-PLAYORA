import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: "0.0.0.0",
    allowedHosts: ["frontend-production-579a1802.up.railway.app"],
    port: Number(process.env.PORT ?? 4173),
    strictPort: true,
  },
});
