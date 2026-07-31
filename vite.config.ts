import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
function stripTrailingSlash(url: string) {
  return url.replace(/\/$/, "");
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  // VITE_SITE_URL: set in .env / Vercel for canonical + OG tags. On Vercel previews, VERCEL_URL is a fallback.
  const fromVite = env.VITE_SITE_URL?.trim();
  const fromVercel =
    process.env.VERCEL_URL?.trim() && !fromVite
      ? `https://${process.env.VERCEL_URL.trim()}`
      : "";
  const siteUrl = stripTrailingSlash(fromVite || fromVercel || "http://localhost:8080");
  const supabaseUrl = env.VITE_SUPABASE_URL?.trim()
    ? stripTrailingSlash(env.VITE_SUPABASE_URL.trim())
    : "";

  return {
    server: {
      host: "::",
      port: 8080,
      hmr: {
        overlay: false,
      },
    },
    plugins: [
      react(),
      mode === "development" && componentTagger(),
      {
        name: "html-site-url",
        transformIndexHtml(html) {
          html = html.replaceAll("__SITE_URL__", siteUrl);
          // Fill in the Supabase preconnect, or drop the tag if unconfigured
          return supabaseUrl
            ? html.replaceAll("__SUPABASE_URL__", supabaseUrl)
            : html.replace(/[ \t]*<link rel="preconnect" href="__SUPABASE_URL__"[^>]*\/>\n?/, "");
        },
      },
    ].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    build: {
      rollupOptions: {
        output: {
          // Stable vendor chunks: app code changes don't invalidate the
          // cached framework bundles in users' browsers.
          manualChunks: {
            react: ["react", "react-dom", "react-router-dom"],
            supabase: ["@supabase/supabase-js"],
            motion: ["framer-motion"],
            icons: ["lucide-react", "@phosphor-icons/react"],
          },
        },
      },
    },
  };
});
