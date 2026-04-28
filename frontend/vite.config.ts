import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const backendUrl = env.VITE_BACKEND_URL || "http://localhost:8000";
  const backendDomain = new URL(backendUrl).origin;

  return {
    plugins: [react()],
    build: {
      outDir: "dist",
      minify: "terser",
      sourcemap: false,
      target: "es2018",
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ["react", "react-dom", "react-router-dom"],
            utils: ["axios"],
          },
        },
      },
    },
    resolve: {
      alias: {
        "@": resolve(__dirname, "src"),
      },
    },
    server: {
      port: 3001,
      strictPort: true,
      proxy: {
        "/api": {
          target: backendDomain,
          changeOrigin: true,
          secure: backendDomain.startsWith("https://"),
          rewrite: (path) => path.replace(/^\/api/, ""),
        },
      },
      hmr: {
        overlay: env.VITE_DISABLE_ERROR_OVERLAY !== "true",
      },
    },
  };
});

