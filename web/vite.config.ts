import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // During `npm run dev`, forward /api to the bridge so the UI and the
    // real device behave the same as in production (single origin).
    proxy: {
      "/api": "http://localhost:3000",
    },
  },
});
