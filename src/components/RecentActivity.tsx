import { CheckCircle2, BookCheck, Sparkles, Activity } from "lucide-react";
import { StaggerContainer, StaggerItem } from "@/components/motion";
import { useRecentActivity } from "@/hooks/queries";

const EVENT_STYLES: Record<string, { icon: React.ElementType; bg: string }> = {
  lesson_completed: { icon: CheckCircle2, bg: "bg-accent text-accent-foreground" },
  module_completed: { icon: BookCheck, bg: "bg-emerald-50 text-success" },
  quiz_passed: { icon: CheckCircle2, bg: "bg-accent text-accent-foreground" },
  ai_note_generated: { icon: Sparkles, bg: "bg-amber-50 text-warning" },
};

const DEFAULT_STYLE = { icon: Activity, bg: "bg-muted text-muted-foreground" };

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  return `${days}d ago`;
}

const RecentActivity = () => {
  const { data, isLoading: loading } = useRecentActivity();
  const items = data ?? [];

  return (
    <div className="bg-card rounded-2xl border border-border/80 p-5 shadow-premium">
      <h3 className="font-display font-semibold text-foreground mb-4 tracking-tight">Recent Activity</h3>
      <div className="space-y-4">
        {loading ? (
          <p className="text-sm text-muted-foreground py-2">Loading...</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground py-2">
            No activity yet. Start a course to see your progress here.
          </p>
        ) : (
          <StaggerContainer className="space-y-4" stagger={0.06}>
            {items.map((a) => {
              const style = EVENT_STYLES[a.event_type] || DEFAULT_STYLE;
              const Icon = style.icon;
              return (
                <StaggerItem key={a.id}>
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${style.bg}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">{a.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {timeAgo(a.created_at)}
                        {a.detail ? ` • ${a.detail}` : ""}
                      </p>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        )}
      </div>
    </div>
  );
};

export default RecentActivity;
