import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import fs from "fs";
import path from "path";
import { componentTagger } from "lovable-tagger";

const MIME_TYPES: Record<string, string> = {
  ".json": "application/json; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

/**
 * Serves root `ct/` and `TASK.md` live at `/ct/*` during development so updates
 * made by external Builder agents appear immediately without rebuilding.
 */
function ctLiveBridgePlugin(): Plugin {
  const repoRoot = path.resolve(__dirname, "../..");
  const ctRoot = path.resolve(repoRoot, "ct");
  const taskFile = path.resolve(repoRoot, "TASK.md");

  return {
    name: "storypedia-ct-live-bridge",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = (req.url || "").split("?")[0];
        const ctMarker = "/ct/";
        const idx = rawUrl.indexOf(ctMarker);
        if (idx === -1) return next();

        const relPath = decodeURIComponent(rawUrl.slice(idx + ctMarker.length));
        if (!relPath || relPath.includes("\0")) return next();

        let targetPath: string | null = null;
        if (relPath === "TASK.md") {
          targetPath = taskFile;
        } else {
          const candidate = path.resolve(ctRoot, relPath);
          if (candidate === ctRoot || candidate.startsWith(ctRoot + path.sep)) {
            targetPath = candidate;
          }
        }

        if (!targetPath || !fs.existsSync(targetPath) || !fs.statSync(targetPath).isFile()) {
          return next();
        }

        const ext = path.extname(targetPath).toLowerCase();
        res.setHeader("Content-Type", MIME_TYPES[ext] || "application/octet-stream");
        res.setHeader("Cache-Control", "no-store");
        fs.createReadStream(targetPath).pipe(res);
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  base: process.env.VITE_BASE_URL || (mode === "production" ? "/WRITE/" : "/"),

  server: {
    host: "0.0.0.0",
    port: 3000,
    allowedHosts: true,
    hmr: false,
    watch: {
      ignored: ["**/public/ct/**"],
    },
  },
  plugins: [react(), ctLiveBridgePlugin(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query"],
  },
}));