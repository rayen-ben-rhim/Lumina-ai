import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link2, Sparkles, X, ArrowRight, Youtube, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { MotionButton } from "@/components/motion";

function isValidPlaylistUrl(url: string): boolean {
  try {
    const u = new URL(url);
    const isYouTube =
      u.hostname.includes("youtube.com") || u.hostname.includes("youtu.be");
    const hasList = !!u.searchParams.get("list");
    return isYouTube && hasList;
  } catch {
    return false;
  }
}

let globalOpen: ((v: boolean) => void) | null = null;

export function useImportModal() {
  const open = useCallback(() => globalOpen?.(true), []);
  return { openImport: open };
}

export default function ImportModal() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    globalOpen = setOpen;
    return () => {
      globalOpen = null;
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    previouslyFocused.current = document.activeElement as HTMLElement | null;
    setUrl("");
    setError("");
    setSubmitting(false);
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => inputRef.current?.focus(), 80);

    return () => {
      clearTimeout(t);
      document.body.style.overflow = "";
      previouslyFocused.current?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open]);

  const handleSubmit = () => {
    const trimmed = url.trim();
    if (!trimmed) {
      setError("Please paste a YouTube playlist URL.");
      return;
    }
    if (!isValidPlaylistUrl(trimmed)) {
      setError("Invalid URL. Make sure it's a YouTube playlist link with a ?list= parameter.");
      return;
    }

    setSubmitting(true);
    setOpen(false);
    toast.success("Starting conversion...");
    navigate("/processing", { state: { sourceUrl: trimmed } });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="import-modal"
          className="fixed inset-0 z-[100]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/45 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />

          <div className="absolute inset-0 flex items-start justify-center pt-[8vh] sm:pt-[12vh] px-4 sm:px-0 pointer-events-none">
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              initial={{ opacity: 0, scale: 0.94, y: -12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="pointer-events-auto w-full max-w-lg bg-card rounded-3xl shadow-premium-lg border border-border/80 overflow-hidden"
            >
              <div className="relative px-6 pt-6 pb-4">
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close import dialog"
                  className="absolute right-4 top-4 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-3 mb-1">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shadow-sm">
                    <Sparkles className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 id={titleId} className="font-display text-lg font-semibold text-foreground tracking-tight">
                      Import Playlist
                    </h2>
                    <p className="text-xs text-muted-foreground">AI-powered course generation</p>
                  </div>
                </div>
              </div>

              <div className="px-6 pb-2">
                <div className="flex items-center gap-2 mb-5">
                  {["Paste URL", "AI Analyzes", "Course Ready"].map((step, i) => (
                    <div key={step} className="flex items-center gap-2 flex-1">
                      <div className="flex items-center gap-1.5">
                        <div className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                          i === 0 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                        }`}>
                          {i + 1}
                        </div>
                        <span className={`text-xs font-medium ${
                          i === 0 ? "text-foreground" : "text-muted-foreground"
                        }`}>
                          {step}
                        </span>
                      </div>
                      {i < 2 && <div className="flex-1 h-px bg-border" />}
                    </div>
                  ))}
                </div>

                <label htmlFor="import-playlist-url" className="block text-sm font-medium text-foreground mb-2">
                  YouTube Playlist URL
                </label>
                <div className="relative">
                  <Youtube className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-red-500" aria-hidden="true" />
                  <input
                    id="import-playlist-url"
                    ref={inputRef}
                    type="text"
                    value={url}
                    onChange={(e) => {
                      setUrl(e.target.value);
                      setError("");
                    }}
                    onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                    placeholder="https://www.youtube.com/playlist?list=..."
                    className={`w-full h-12 pl-10 pr-4 rounded-xl bg-muted/50 border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 transition-all ${
                      error
                        ? "border-destructive focus:ring-destructive/20"
                        : "border-border focus:ring-primary/20 focus:border-primary"
                    }`}
                  />
                </div>
                {error && (
                  <p className="mt-1.5 text-xs text-destructive font-medium" role="alert">{error}</p>
                )}

                <div className="mt-4 p-3 rounded-lg bg-primary/5 border border-primary/10 flex items-start gap-2.5">
                  <Link2 className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-foreground font-medium">How to get a playlist URL</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                      Open YouTube, go to the playlist page, and copy the URL from your browser's address bar. It should contain <code className="text-primary font-mono">?list=</code> in it.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between px-6 py-4 mt-2 border-t border-border bg-muted/20">
                <button
                  onClick={() => setOpen(false)}
                  className="h-10 px-5 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
                <MotionButton
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="h-10 px-6 rounded-xl bg-gradient-to-r from-primary to-primary-glow text-white text-sm font-semibold flex items-center gap-2 disabled:opacity-50 shadow-glow"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      Convert to Course
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </MotionButton>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
