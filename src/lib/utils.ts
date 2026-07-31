import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Responsive attributes for YouTube thumbnail URLs.
 * mqdefault (320x180) and hqdefault (480x360) exist for every video, so the
 * browser can pick the smaller file on narrow cards without risking a 404.
 * Non-YouTube URLs pass through untouched.
 */
export function thumbSrcSet(url: string | null | undefined): {
  src: string;
  srcSet?: string;
  sizes?: string;
} {
  if (!url) return { src: "" };
  const m = url.match(/^(https?:\/\/i\d?\.ytimg\.com\/vi\/[^/]+\/)[^/]+(\.jpg)/);
  if (!m) return { src: url };
  const [, base, ext] = m;
  return {
    src: `${base}hqdefault${ext}`,
    srcSet: `${base}mqdefault${ext} 320w, ${base}hqdefault${ext} 480w`,
    sizes: "(max-width: 640px) 100vw, 420px",
  };
}
