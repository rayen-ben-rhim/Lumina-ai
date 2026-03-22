import { useCallback, useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, BookOpen, Settings, PlusCircle, LogOut,
  Sparkles, ChevronRight, X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useImportModal } from "@/components/ImportModal";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/", section: "main" },
  { icon: BookOpen, label: "My Courses", path: "/courses", section: "main" },
  { icon: Settings, label: "Settings", path: "/settings", section: "other" },
];

let globalToggle: ((v?: boolean) => void) | null = null;

export function useSidebarToggle() {
  const toggle = useCallback((v?: boolean) => globalToggle?.(v), []);
  return { toggleSidebar: toggle };
}

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuth();
  const { openImport } = useImportModal();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    globalToggle = (v?: boolean) => setMobileOpen((prev) => v ?? !prev);
    return () => { globalToggle = null; };
  }, []);

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const fullName =
    user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User";
  const initials = fullName
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  const avatarUrl = user?.user_metadata?.avatar_url as string | undefined;
  const email = user?.email || "";

  const isActive = (item: (typeof navItems)[number]) => {
    if (item.label === "Dashboard" && location.pathname === "/") return true;
    if (item.label === "My Courses" && location.pathname.startsWith("/courses")) return true;
    if (item.label === "Settings" && location.pathname === "/settings") return true;
    return item.path !== "/" && location.pathname === item.path;
  };

  const mainItems = navItems.filter((i) => i.section === "main");
  const otherItems = navItems.filter((i) => i.section === "other");

  const navContent = (
    <>
      {/* Logo */}
      <div className="px-5 pt-6 pb-5 flex items-center justify-between">
        <div
          className="flex items-center gap-2.5 cursor-pointer group"
          onClick={() => navigate("/")}
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-[#4f46e5] flex items-center justify-center shadow-lg shadow-primary/25 group-hover:shadow-primary/40 transition-shadow">
            <Sparkles className="w-4.5 h-4.5 text-white" />
          </div>
          <div>
            <h1 className="text-[15px] font-bold text-foreground leading-tight">Lumina</h1>
            <p className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase leading-tight">Learning</p>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* New Course CTA */}
      <div className="px-3 mb-1">
        <button
          onClick={openImport}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-primary to-[#4f46e5] text-white text-sm font-semibold hover:shadow-lg hover:shadow-primary/25 hover:scale-[1.02] transition-all active:scale-[0.97]"
        >
          <PlusCircle className="w-4 h-4" />
          New Course
        </button>
      </div>

      {/* Main Nav */}
      <nav className="flex-1 px-3 pt-5">
        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">Menu</p>
        <div className="space-y-0.5">
          {mainItems.map((item) => {
            const active = isActive(item);
            return (
              <button
                key={item.label}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 group relative ${
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                  active ? "bg-primary/15" : "bg-transparent group-hover:bg-muted"
                }`}>
                  <item.icon className={`w-[18px] h-[18px] transition-colors ${active ? "text-primary" : ""}`} />
                </div>
                <span className="flex-1 text-left">{item.label}</span>
                {active && <div className="w-1.5 h-1.5 rounded-full bg-primary" />}
              </button>
            );
          })}
        </div>

        <div className="my-4 mx-3 h-px bg-border/60" />

        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">General</p>
        <div className="space-y-0.5">
          {otherItems.map((item) => {
            const active = isActive(item);
            return (
              <button
                key={item.label}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 group ${
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                  active ? "bg-primary/15" : "bg-transparent group-hover:bg-muted"
                }`}>
                  <item.icon className={`w-[18px] h-[18px] ${active ? "text-primary" : ""}`} />
                </div>
                <span className="flex-1 text-left">{item.label}</span>
                {active && <div className="w-1.5 h-1.5 rounded-full bg-primary" />}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Bottom section */}
      <div className="p-3 space-y-1">
        <button
          onClick={() => signOut()}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-all group"
        >
          <div className="w-8 h-8 rounded-lg flex items-center justify-center group-hover:bg-destructive/10 transition-colors">
            <LogOut className="w-[18px] h-[18px]" />
          </div>
          Sign Out
        </button>

        <div className="mx-3 h-px bg-border/60" />

        <button
          onClick={() => navigate("/settings")}
          className="w-full flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-muted/60 transition-colors group"
        >
          {avatarUrl ? (
            <img src={avatarUrl} alt={fullName} className="w-9 h-9 rounded-lg object-cover ring-2 ring-border" />
          ) : (
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center ring-2 ring-border">
              <span className="text-xs font-bold text-primary">{initials}</span>
            </div>
          )}
          <div className="flex-1 min-w-0 text-left">
            <p className="text-[13px] font-semibold text-foreground truncate leading-tight">{fullName}</p>
            <p className="text-[11px] text-muted-foreground truncate leading-tight mt-0.5">{email}</p>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors shrink-0" />
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-56 bg-card/80 backdrop-blur-xl border-r border-border/50 flex-col z-20">
        {navContent}
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={`lg:hidden fixed left-0 top-0 bottom-0 w-64 bg-card border-r border-border/50 flex flex-col z-50 transition-transform duration-300 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {navContent}
      </aside>
    </>
  );
};

export default Sidebar;
