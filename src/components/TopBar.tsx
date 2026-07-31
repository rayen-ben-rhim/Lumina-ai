import { Search, Bell, Menu } from "lucide-react";
import { motion } from "framer-motion";
import UserAvatar from "@/components/UserAvatar";
import { useSearchModal } from "@/components/SearchModal";
import { useSidebarToggle } from "@/components/Sidebar";

const TopBar = () => {
  const { openSearch } = useSearchModal();
  const { toggleSidebar } = useSidebarToggle();

  return (
    <header className="h-14 lg:h-16 border-b border-border/40 bg-card/70 backdrop-blur-2xl flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30 gap-3">
      <button
        onClick={() => toggleSidebar()}
        aria-label="Open navigation menu"
        className="lg:hidden p-2 -ml-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
      >
        <Menu className="w-5 h-5" />
      </button>

      <span className="font-display text-sm font-semibold text-foreground hidden lg:block tracking-tight">
        Lumina Learning
      </span>

      <div className="flex-1 max-w-lg lg:mx-8">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={openSearch}
          aria-label="Search knowledge base"
          className="w-full h-9 lg:h-10 pl-9 lg:pl-10 pr-3 lg:pr-4 rounded-xl bg-muted/80 text-sm text-muted-foreground text-left flex items-center gap-2 hover:bg-muted transition-colors relative border border-transparent hover:border-border/60"
        >
          <Search className="absolute left-3 w-4 h-4 text-muted-foreground" aria-hidden="true" />
          <span className="flex-1 truncate hidden sm:inline">Search your knowledge base...</span>
          <span className="flex-1 truncate sm:hidden">Search...</span>
          <kbd className="hidden md:inline-flex h-5 items-center gap-1 rounded-md border border-border bg-card px-1.5 font-mono text-[10px] font-medium text-muted-foreground shadow-sm">
            ⌘K
          </kbd>
        </motion.button>
      </div>

      <div className="flex items-center gap-2 lg:gap-4">
        <motion.button
          whileTap={{ scale: 0.92 }}
          aria-label="Notifications"
          className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <Bell className="w-5 h-5" />
        </motion.button>
        <div className="hidden sm:block">
          <UserAvatar showName />
        </div>
        <div className="sm:hidden">
          <UserAvatar />
        </div>
      </div>
    </header>
  );
};

export default TopBar;
