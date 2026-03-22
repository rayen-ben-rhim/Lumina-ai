import { useEffect, useState } from "react";
import { CheckCircle2, BookCheck, Sparkles, Activity } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";

interface ActivityItem {
  id: string;
  event_type: string;
  title: string;
  detail: string | null;
  created_at: string;
}

const EVENT_STYLES: Record<string, { icon: React.ElementType; bg: string }> = {
  lesson_completed: { icon: CheckCircle2, bg: "bg-accent text-accent-foreground" },
  module_completed: { icon: BookCheck, bg: "bg-green-50 text-success" },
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
  const { user } = useAuth();
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    async function load() {
      const { data } = await supabase
        .from("activity_log")
        .select("id, event_type, title, detail, created_at")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(5);

      if (data) setItems(data);
      setLoading(false);
    }

    load();
  }, [user]);

  return (
    <div className="bg-card rounded-xl border border-border p-5">
      <h3 className="font-semibold text-foreground mb-4">Recent Activity</h3>
      <div className="space-y-4">
        {loading ? (
          <p className="text-sm text-muted-foreground py-2">Loading...</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground py-2">No activity yet. Start a course to see your progress here.</p>
        ) : (
          items.map((a) => {
            const style = EVENT_STYLES[a.event_type] || DEFAULT_STYLE;
            const Icon = style.icon;
            return (
              <div key={a.id} className="flex items-start gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${style.bg}`}>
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
            );
          })
        )}
      </div>
    </div>
  );
};

export default RecentActivity;
