/**
 * Base URL for Supabase auth redirects (OAuth return URL, email confirmation).
 *
 * Set `VITE_SITE_URL` in Vercel / `.env` to your live app (e.g. `https://your-app.vercel.app`
 * with no trailing slash). Add the same URL under Supabase → Authentication → URL Configuration:
 * **Site URL** and **Redirect URLs** (e.g. `https://your-app.vercel.app/**`).
 *
 * If unset, falls back to `window.location.origin` (fine for local dev).
 */
export function getAuthRedirectOrigin(): string {
  const envUrl = import.meta.env.VITE_SITE_URL?.trim().replace(/\/$/, "");
  if (envUrl) return envUrl;
  if (typeof window !== "undefined") return window.location.origin;
  return "";
}

export function getAuthRedirectUrl(path = "/"): string {
  const origin = getAuthRedirectOrigin();
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${origin}${p}`;
}
