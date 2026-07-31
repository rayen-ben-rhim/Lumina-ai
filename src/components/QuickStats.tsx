import { motion } from "framer-motion";
import { AnimatedNumber } from "@/components/motion";
import { useEnrollments, useLearningStats } from "@/hooks/queries";

const QuickStats = () => {
  // Enrollment counts come from the shared enrollments cache (same request
  // the dashboard course grid uses) instead of a duplicate query.
  const { data: enrollments } = useEnrollments();
  const { data: learning } = useLearningStats();

  const stats = {
    lessonsCompleted: learning?.lessonsCompleted ?? 0,
    avgScore: learning?.avgScore ?? 0,
    enrolledCount: enrollments?.length ?? 0,
    completedCourses: (enrollments ?? []).filter((e) => e.completed_at !== null).length,
  };

  const goalTotal = Math.max(stats.enrolledCount, 1);
  const goalPercent = Math.round((stats.completedCourses / goalTotal) * 100);
  const circumference = 2 * Math.PI * 20;
  const goalDash = (goalPercent / 100) * circumference;

  return (
    <div className="bg-card rounded-2xl border border-border/80 p-5 shadow-premium">
      <h3 className="font-display font-semibold text-foreground mb-4 tracking-tight">Quick Stats</h3>

      <div className="grid grid-cols-2 gap-4 mb-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Completed</p>
          <AnimatedNumber
            value={stats.lessonsCompleted}
            className="text-3xl font-bold text-primary mt-0.5 block"
          />
          <p className="text-[11px] text-muted-foreground">Lessons total</p>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Avg. Score</p>
          <AnimatedNumber
            value={stats.avgScore}
            suffix="%"
            className="text-3xl font-bold text-success mt-0.5 block"
          />
          <p className="text-[11px] text-muted-foreground">From AI Quizzes</p>
        </div>
      </div>

      <div className="flex items-center gap-3 pt-4 border-t border-border/70">
        <div className="relative w-12 h-12">
          <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="20" fill="none" stroke="hsl(var(--muted))" strokeWidth="3" />
            <motion.circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth="3"
              strokeLinecap="round"
              initial={{ strokeDasharray: `0 ${circumference}` }}
              animate={{ strokeDasharray: `${goalDash} ${circumference}` }}
              transition={{ type: "spring", stiffness: 60, damping: 18, delay: 0.3 }}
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
