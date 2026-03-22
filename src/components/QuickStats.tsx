import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";

interface Stats {
  lessonsCompleted: number;
  avgScore: number;
  enrolledCount: number;
  completedCourses: number;
}

const QuickStats = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({
    lessonsCompleted: 0,
    avgScore: 0,
    enrolledCount: 0,
    completedCourses: 0,
  });

  useEffect(() => {
    if (!user) return;

    async function load() {
      const [lessonRes, quizRes, enrollRes] = await Promise.all([
        supabase
          .from("lesson_progress")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user!.id)
          .eq("status", "completed"),
        supabase
          .from("quiz_attempts")
          .select("is_correct")
          .eq("user_id", user!.id),
        supabase
          .from("enrollments")
          .select("id, completed_at", { count: "exact" })
          .eq("user_id", user!.id),
      ]);

      const lessonsCompleted = lessonRes.count ?? 0;

      let avgScore = 0;
      if (quizRes.data && quizRes.data.length > 0) {
        const correct = quizRes.data.filter((q) => q.is_correct).length;
        avgScore = Math.round((correct / quizRes.data.length) * 100);
      }

      const enrolledCount = enrollRes.count ?? 0;
      const completedCourses = enrollRes.data
        ? enrollRes.data.filter((e) => e.completed_at !== null).length
        : 0;

      setStats({ lessonsCompleted, avgScore, enrolledCount, completedCourses });
    }

    load();
  }, [user]);

  const goalTotal = Math.max(stats.enrolledCount, 1);
  const goalPercent = Math.round((stats.completedCourses / goalTotal) * 100);
  const goalDash = (goalPercent / 100) * 2 * Math.PI * 20;

  return (
    <div className="bg-card rounded-xl border border-border p-5">
      <h3 className="font-semibold text-foreground mb-4">Quick Stats</h3>

      <div className="grid grid-cols-2 gap-4 mb-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Completed</p>
          <p className="text-3xl font-bold text-primary mt-0.5">{stats.lessonsCompleted}</p>
          <p className="text-[11px] text-muted-foreground">Lessons total</p>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Avg. Score</p>
          <p className="text-3xl font-bold text-success mt-0.5">{stats.avgScore}%</p>
          <p className="text-[11px] text-muted-foreground">From AI Quizzes</p>
        </div>
      </div>

      <div className="flex items-center gap-3 pt-4 border-t border-border">
        <div className="relative w-12 h-12">
          <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="20" fill="none" stroke="hsl(var(--muted))" strokeWidth="3" />
            <circle
              cx="24" cy="24" r="20" fill="none"
              stroke="hsl(var(--primary))" strokeWidth="3"
              strokeDasharray={`${goalDash} ${2 * Math.PI * 20}`}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-foreground">
            {goalPercent}%
          </span>
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">Course Progress</p>
          <p className="text-xs text-muted-foreground">
            {stats.completedCourses} of {stats.enrolledCount} courses completed
          </p>
        </div>
      </div>
    </div>
  );
};

export default QuickStats;
