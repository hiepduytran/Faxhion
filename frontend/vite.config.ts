import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes("node_modules")) {
            if (id.includes("react-dom") || id.includes("react-router")) {
              return "vendor-react";
            }
            if (id.includes("antd") || id.includes("@ant-design")) {
              return "vendor-antd";
            }
            if (
              id.includes("@reduxjs/toolkit") ||
              id.includes("react-redux") ||
              id.includes("@tanstack/react-query")
            ) {
              return "vendor-state";
            }
            if (
              id.includes("socket.io-client") ||
              id.includes("engine.io-client") ||
              id.includes("axios")
            ) {
              return "vendor-network";
            }
            if (
              id.includes("zod") ||
              id.includes("react-hook-form") ||
              id.includes("@hookform")
            ) {
              return "vendor-forms";
            }
            if (id.includes("react-icons")) {
              return "vendor-icons";
            }
          }
        },
      },
    },
  },
  server: {
    port: 5173,
    open: false,
  },
});
