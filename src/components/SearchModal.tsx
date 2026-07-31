import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen, GraduationCap, PlayCircle, Settings, Home,
  Sparkles, Search, Loader2, FileText,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";

interface SearchResult {
  id: string;
  type: "course" | "lesson";
  title: string;
  subtitle: string;
  url: string;
  icon: typeof BookOpen;
}

const QUICK_LINKS = [
  { label: "Dashboard", url: "/", icon: Home },
  { label: "My Courses", url: "/courses", icon: GraduationCap },
  { label: "Settings", url: "/settings", icon: Settings },
];

export default function SearchModal() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const listRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const titleId = useId();

  // Cmd+K / Ctrl+K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (!open) return;

    previouslyFocused.current = document.activeElement as HTMLElement | null;
    setQuery("");
    setResults([]);
    setSelectedIdx(0);
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => inputRef.current?.focus(), 50);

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

  const search = useCallback(
    async (q: string) => {
      if (!q.trim() || !user) {
        setResults([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      const term = `%${q.trim()}%`;

      const [coursesRes, lessonsRes] = await Promise.all([
        supabase
          .from("courses")
          .select("id, slug, title, category")
          .ilike("title", term)
          .eq("published", true)
          .limit(5),
        supabase
          .from("lessons")
          .select("id, title, display_id, module:modules ( title, course:courses ( title, slug ) )")
          .ilike("title", term)
          .limit(6),
      ]);

      const items: SearchResult[] = [];

      for (const c of coursesRes.data ?? []) {
        items.push({
          id: c.id,
          type: "course",
          title: c.title,
          subtitle: c.category || "Course",
          url: `/courses/${c.slug}`,
          icon: BookOpen,
        });
      }

      for (const l of lessonsRes.data ?? []) {
        const mod = l.module as any;
        const course = mod?.course as any;
        items.push({
          id: l.id,
          type: "lesson",
          title: `${l.display_id ? l.display_id + " — " : ""}${l.title}`,
          subtitle: course?.title || mod?.title || "Lesson",
          url: `/lesson/${l.id}`,
          icon: PlayCircle,
        });
      }

      setResults(items);
      setSelectedIdx(0);
      setLoading(false);
    },
    [user]
  );

  const onQueryChange = (val: string) => {
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(val), 250);
  };

  const go = (url: string) => {
    setOpen(false);
    navigate(url);
  };

  const allItems = query.trim()
    ? results
    : [];

  const showQuickLinks = !query.trim();

  const totalSelectable = showQuickLinks
    ? QUICK_LINKS.length
    : allItems.length;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIdx((i) => (i + 1) % Math.max(totalSelectable, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIdx((i) => (i - 1 + Math.max(totalSelectable, 1)) % Math.max(totalSelectable, 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (showQuickLinks && QUICK_LINKS[selectedIdx]) {
        go(QUICK_LINKS[selectedIdx].url);
      } else if (allItems[selectedIdx]) {
        go(allItems[selectedIdx].url);
      }
    }
  };

  // Scroll selected item into view
  useEffect(() => {
    const el = listRef.current?.querySelector("[data-selected='true']");
    el?.scrollIntoView({ block: "nearest" });
  }, [selectedIdx]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="search-modal"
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

          <div className="absolute inset-0 flex items-start justify-center pt-[10vh] sm:pt-[15vh] px-4 sm:px-0 pointer-events-none">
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
              className="pointer-events-auto w-full max-w-xl bg-card rounded-3xl shadow-premium-lg border border-border/80 overflow-hidden"
            >
              <h2 id={titleId} className="sr-only">Search</h2>
              <div className="flex items-center gap-3 px-5 h-14 border-b border-border">
                {loading ? (
                  <Loader2 className="w-5 h-5 text-primary animate-spin shrink-0" aria-hidden="true" />
                ) : (
                  <Search className="w-5 h-5 text-muted-foreground shrink-0" aria-hidden="true" />
                )}
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => onQueryChange(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search courses, lessons, or navigate..."
                  aria-label="Search courses and lessons"
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
                />
                <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                  ESC
                </kbd>
              </div>

              <div ref={listRef} className="max-h-[360px] overflow-y-auto py-2">
                {showQuickLinks && (
                  <div className="px-3 py-1.5">
                    <p className="px-2 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                      Quick Links
                    </p>
                    {QUICK_LINKS.map((link, i) => (
                      <button
                        key={link.url}
                        data-selected={selectedIdx === i}
                        onClick={() => go(link.url)}
                        onMouseEnter={() => setSelectedIdx(i)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                          selectedIdx === i
                            ? "bg-primary/10 text-primary"
                            : "text-foreground hover:bg-muted"
                        }`}
                      >
                        <link.icon className="w-4 h-4 shrink-0" />
                        <span className="font-medium">{link.label}</span>
                      </button>
                    ))}
                  </div>
                )}

                {query.trim() && !loading && results.length === 0 && (
                  <div className="py-12 text-center">
                    <FileText className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">
                      No results for "<span className="font-medium text-foreground">{query}</span>"
                    </p>
                    <p className="text-xs text-muted-foreground/60 mt-1">Try a different keyword</p>
                  </div>
                )}

                {query.trim() && results.length > 0 && (
                  <>
                    {results.filter((r) => r.type === "course").length > 0 && (
                      <div className="px-3 py-1.5">
                        <p className="px-2 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                          Courses
                        </p>
                        {results
                          .filter((r) => r.type === "course")
                          .map((r) => {
                            const idx = allItems.indexOf(r);
                            return (
                              <button
                                key={r.id}
                                data-selected={selectedIdx === idx}
                                onClick={() => go(r.url)}
                                onMouseEnter={() => setSelectedIdx(idx)}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                                  selectedIdx === idx
                                    ? "bg-primary/10 text-primary"
                                    : "text-foreground hover:bg-muted"
                                }`}
                              >
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                  selectedIdx === idx ? "bg-primary/20" : "bg-muted"
                                }`}>
                                  <r.icon className="w-4 h-4" />
                                </div>
                                <div className="text-left min-w-0">
                                  <p className="font-medium truncate">{r.title}</p>
                                  <p className="text-xs text-muted-foreground truncate">{r.subtitle}</p>
                                </div>
                              </button>
                            );
                          })}
                      </div>
                    )}

                    {results.filter((r) => r.type === "lesson").length > 0 && (
                      <div className="px-3 py-1.5">
                        <p className="px-2 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                          Lessons
                        </p>
                        {results
                          .filter((r) => r.type === "lesson")
                          .map((r) => {
                            const idx = allItems.indexOf(r);
                            return (
                              <button
                                key={r.id}
                                data-selected={selectedIdx === idx}
                                onClick={() => go(r.url)}
                                onMouseEnter={() => setSelectedIdx(idx)}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                                  selectedIdx === idx
                                    ? "bg-primary/10 text-primary"
                                    : "text-foreground hover:bg-muted"
                                }`}
                              >
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                  selectedIdx === idx ? "bg-primary/20" : "bg-muted"
                                }`}>
                                  <r.icon className="w-4 h-4" />
                                </div>
                                <div className="text-left min-w-0">
                                  <p className="font-medium truncate">{r.title}</p>
                                  <p className="text-xs text-muted-foreground truncate">{r.subtitle}</p>
                                </div>
                              </button>
                            );
                          })}
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="flex items-center justify-between px-5 py-2.5 border-t border-border bg-muted/30">
                <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <kbd className="inline-flex h-4 items-center rounded border border-border bg-card px-1 font-mono">↑↓</kbd>
                    Navigate
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="inline-flex h-4 items-center rounded border border-border bg-card px-1 font-mono">↵</kbd>
                    Open
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="inline-flex h-4 items-center rounded border border-border bg-card px-1 font-mono">esc</kbd>
                    Close
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <Sparkles className="w-3 h-3" />
                  Lumina Search
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function useSearchModal() {
  const open = useCallback(() => {
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "k", metaKey: true })
    );
  }, []);

  return { openSearch: open };
}
