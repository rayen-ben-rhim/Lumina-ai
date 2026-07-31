import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  SquaresFour, GraduationCap, GearSix, Plus, SignOut,
  CaretRight, X, SunHorizon, SunDim, MoonStars,
  type Icon,
} from "@phosphor-icons/react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useImportModal } from "@/components/ImportModal";
import { Logo } from "@/components/Logo";

type NavItem = { icon: Icon; label: string; path: string };

const navItems: NavItem[] = [
  { icon: SquaresFour, label: "Dashboard", path: "/" },
  { icon: GraduationCap, label: "My Courses", path: "/courses" },
  { icon: GearSix, label: "Settings", path: "/settings" },
];

let globalToggle: ((v?: boolean) => void) | null = null;

// The sidebar remounts on every route change (each page renders its own
// <Sidebar />), so we only play the entrance animation on the first mount
// per session to avoid a "refresh" feel when navigating.
let hasAnimatedOnce = false;

export function useSidebarToggle() {
  const toggle = useCallback((v?: boolean) => globalToggle?.(v), []);
  return { toggleSidebar: toggle };
}

const navSpring = { type: "spring" as const, stiffness: 420, damping: 34 };

function useGreeting() {
  return useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return { text: "Good morning", Icon: SunHorizon };
    if (h < 18) return { text: "Good afternoon", Icon: SunDim };
    return { text: "Good evening", Icon: MoonStars };
  }, []);
}

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuth();
  const { openImport } = useImportModal();
  const [mobileOpen, setMobileOpen] = useState(false);
  const reduce = useReducedMotion();
  const greeting = useGreeting();
  const [animateIn] = useState(() => !hasAnimatedOnce);

  useEffect(() => {
    hasAnimatedOnce = true;
  }, []);

  useEffect(() => {
    globalToggle = (v?: boolean) => setMobileOpen((prev) => v ?? !prev);
    return () => { globalToggle = null; };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const fullName =
    user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User";
  const firstName = fullName.split(" ")[0];
  const initials = fullName
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  const avatarUrl = user?.user_metadata?.avatar_url as string | undefined;
  const email = user?.email || "";

  const isActive = (item: NavItem) => {
    if (item.path === "/") return location.pathname === "/";
    return location.pathname.startsWith(item.path);
  };

  const entrance = (delay: number) => {
    if (!animateIn) return { initial: false as const };
    if (reduce) {
      return { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.15 } };
    }
    return {
      initial: { opacity: 0, y: 6 },
      animate: { opacity: 1, y: 0 },
      transition: { type: "spring" as const, stiffness: 300, damping: 30, delay },
    };
  };

  const renderNavButton = (item: NavItem, layoutId: string) => {
    const active = isActive(item);
    return (
      <button
        key={`${layoutId}-${item.label}`}
        onClick={() => navigate(item.path)}
        className={`w-full flex items-center gap-3 px-3 py-[9px] rounded-lg text-[13.5px] transition-colors duration-200 relative ${
          active
            ? "text-foreground font-medium"
            : "text-muted-foreground font-normal hover:text-foreground"
        }`}
      >
        {active && (
          <motion.div
            layoutId={layoutId}
            className="absolute inset-0 rounded-lg bg-secondary ring-1 ring-inset ring-border/60"
            transition={navSpring}
          />
        )}
        <item.icon
          size={19}
          weight={active ? "fill" : "regular"}
          className={`relative z-10 shrink-0 transition-colors duration-200 ${
            active ? "text-primary" : "text-muted-foreground/80"
          }`}
        />
        <span className="relative z-10 flex-1 text-left tracking-[-0.01em]">
          {item.label}
        </span>
      </button>
    );
  };

  const renderNavContent = (layoutId: string) => (
    <div className="relative flex flex-col h-full overflow-hidden grain">
      <motion.div {...entrance(0)} className="px-5 pt-7 pb-2 flex items-start justify-between">
        <Logo onClick={() => navigate("/")} />
        <button
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 -mr-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <X size={20} />
        </button>
      </motion.div>

      <motion.div {...entrance(0.04)} className="px-5 pt-5 pb-5">
        <div className="flex items-center gap-1.5">
          <greeting.Icon size={13} weight="duotone" className="text-muted-foreground/70" />
          <p className="text-[10.5px] font-medium tracking-[0.08em] uppercase text-muted-foreground/70">
            {greeting.text}
          </p>
        </div>
        <p className="font-display text-[19px] italic text-foreground mt-1 leading-snug">
          {firstName}
        </p>
      </motion.div>

      <motion.div {...entrance(0.08)} className="px-4">
        <button
          onClick={openImport}
          className="w-full flex items-center justify-center gap-2 px-4 py-[10px] rounded-lg bg-[#7c6ce5] text-white text-[13.5px] font-medium tracking-[-0.01em] transition-all duration-200 hover:bg-[#6f5edd] active:scale-[0.98] shadow-[0_4px_14px_rgba(124,108,229,0.35)]"
        >
          <Plus size={15} weight="bold" />
          New course
        </button>
      </motion.div>

      <nav className="flex-1 px-4 pt-7">
        <div className="space-y-1">
          {navItems.map((item, i) => (
            <motion.div key={item.label} {...entrance(0.12 + i * 0.04)}>
              {renderNavButton(item, layoutId)}
            </motion.div>
          ))}
        </div>
      </nav>

      <motion.div {...entrance(0.24)} className="px-4 pb-4">
        <div className="mb-3 h-px bg-border/70" />
        <div className="flex items-center gap-2.5 rounded-lg p-2 -m-2 group">
          <button
            onClick={() => navigate("/settings")}
            className="flex items-center gap-2.5 flex-1 min-w-0 text-left"
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={fullName}
                loading="lazy"
                decoding="async"
                width={34}
                height={34}
                className="w-[34px] h-[34px] rounded-full object-cover ring-1 ring-border shrink-0"
              />
            ) : (
              <div className="w-[34px] h-[34px] rounded-full bg-secondary flex items-center justify-center ring-1 ring-border shrink-0">
                <span className="text-[11px] font-semibold text-foreground/70">{initials}</span>
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-medium text-foreground truncate leading-tight">
                {fullName}
              </p>
              <p className="text-[11px] text-muted-foreground truncate leading-tight mt-0.5">
                {email}
              </p>
            </div>
          </button>
          <button
            onClick={() => signOut()}
            aria-label="Sign out"
            title="Sign out"
            className="p-2 rounded-lg text-muted-foreground/60 hover:text-destructive hover:bg-destructive/5 transition-colors duration-200 shrink-0"
          >
            <SignOut size={17} />
          </button>
        </div>
      </motion.div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-56 bg-card/70 backdrop-blur-2xl border-r border-border/50 flex-col z-20">
        {renderNavContent("sidebar-active-desktop")}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={reduce ? { opacity: 0 } : { x: "-100%" }}
              animate={reduce ? { opacity: 1 } : { x: 0 }}
              exit={reduce ? { opacity: 0 } : { x: "-100%" }}
              transition={reduce ? { duration: 0.15 } : { type: "spring", stiffness: 340, damping: 36 }}
              className="lg:hidden fixed left-0 top-0 bottom-0 w-64 bg-card border-r border-border/50 flex flex-col z-50 shadow-premium-lg"
            >
              {renderNavContent("sidebar-active-mobile")}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
