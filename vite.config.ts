import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "CHAT_PROXY_");
  const proxyPort = env.CHAT_PROXY_PORT || "8787";
  const proxyTarget = env.CHAT_PROXY_URL || `http://localhost:${proxyPort}`;

  return {
    server: {
      host: "::",
      port: 8080,
      // Local dev: forward /api to the lightweight dev proxy (scripts/dev-proxy.mjs).
      // In production Vercel serves /api from the serverless function in api/.
      proxy: {
        "/api": proxyTarget,
      },
    },
    plugins: [react()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
