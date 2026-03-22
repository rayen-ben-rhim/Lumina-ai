import { Search, Bell, Menu } from "lucide-react";
import UserAvatar from "@/components/UserAvatar";
import { useSearchModal } from "@/components/SearchModal";
import { useSidebarToggle } from "@/components/Sidebar";

const TopBar = () => {
  const { openSearch } = useSearchModal();
  const { toggleSidebar } = useSidebarToggle();

  return (
    <header className="h-14 lg:h-16 border-b border-border/50 bg-card/80 backdrop-blur-xl flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30 gap-3">
      <button
        onClick={() => toggleSidebar()}
        className="lg:hidden p-2 -ml-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
      >
        <Menu className="w-5 h-5" />
      </button>

      <span className="text-sm font-semibold text-foreground hidden lg:block">Lumina Learning</span>

      <div className="flex-1 max-w-lg lg:mx-8">
        <button
          onClick={openSearch}
          className="w-full h-9 lg:h-10 pl-9 lg:pl-10 pr-3 lg:pr-4 rounded-lg bg-muted text-sm text-muted-foreground text-left flex items-center gap-2 hover:bg-muted/80 transition-colors relative"
        >
          <Search className="absolute left-3 w-4 h-4 text-muted-foreground" />
          <span className="flex-1 truncate hidden sm:inline">Search your knowledge base...</span>
          <span className="flex-1 truncate sm:hidden">Search...</span>
          <kbd className="hidden md:inline-flex h-5 items-center gap-1 rounded border border-border bg-card px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
            ⌘K
          </kbd>
        </button>
      </div>

      <div className="flex items-center gap-2 lg:gap-4">
        <button className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors active:scale-[0.95]">
          <Bell className="w-5 h-5" />
        </button>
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
