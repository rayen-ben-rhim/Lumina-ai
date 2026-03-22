import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link2, Sparkles, X, ArrowRight, Youtube, Loader2 } from "lucide-react";
import { toast } from "sonner";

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

  useEffect(() => {
    globalOpen = setOpen;
    return () => {
      globalOpen = null;
    };
  }, []);

  useEffect(() => {
    if (open) {
      setUrl("");
      setError("");
      setSubmitting(false);
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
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

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100]" onClick={() => setOpen(false)}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150" />

      <div className="absolute inset-0 flex items-start justify-center pt-[8vh] sm:pt-[12vh] px-4 sm:px-0">
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg bg-card rounded-2xl shadow-2xl border border-border overflow-hidden animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-200"
        >
          {/* Header */}
          <div className="relative px-6 pt-6 pb-4">
            <button
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-foreground">Import Playlist</h2>
                <p className="text-xs text-muted-foreground">AI-powered course generation</p>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="px-6 pb-2">
            {/* Steps preview */}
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
                  {i < 2 && (
                    <div className="flex-1 h-px bg-border" />
                  )}
                </div>
              ))}
            </div>

            {/* Input */}
            <label className="block text-sm font-medium text-foreground mb-2">
              YouTube Playlist URL
            </label>
            <div className="relative">
              <Youtube className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-red-500" />
              <input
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
              <p className="mt-1.5 text-xs text-destructive font-medium">{error}</p>
            )}

            {/* Tip */}
            <div className="mt-4 p-3 rounded-lg bg-primary/5 border border-primary/10 flex items-start gap-2.5">
              <Link2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-foreground font-medium">How to get a playlist URL</p>
                <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                  Open YouTube, go to the playlist page, and copy the URL from your browser's address bar. It should contain <code className="text-primary font-mono">?list=</code> in it.
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-6 py-4 mt-2 border-t border-border bg-muted/20">
            <button
              onClick={() => setOpen(false)}
              className="h-10 px-5 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="h-10 px-6 rounded-xl bg-gradient-to-r from-primary to-[#4f46e5] text-white text-sm font-semibold hover:opacity-90 transition-opacity active:scale-[0.97] flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-primary/20"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Convert to Course
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
