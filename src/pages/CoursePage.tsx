import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Play, Clock, FileText, ClipboardCheck, ChevronUp, ChevronDown,
  CheckCircle2, PlayCircle, Lock, Sparkles, Search, Bell, Menu, User, ChevronRight, Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar, { useSidebarToggle } from "@/components/Sidebar";
import UserAvatar from "@/components/UserAvatar";
import { useSearchModal } from "@/components/SearchModal";
import { FadeUp, MotionButton, PageTransition } from "@/components/motion";
import { useCourseDetail } from "@/hooks/queries";

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function formatSeconds(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

const CoursePage = () => {
  const navigate = useNavigate();
  const { id: slug } = useParams<{ id: string }>();
  const { openSearch } = useSearchModal();
  const { toggleSidebar } = useSidebarToggle();
  const [expandedModule, setExpandedModule] = useState<number>(1);
  const { data: course, isLoading: loading } = useCourseDetail(slug);

  if (loading) {
    return (
      <div className="min-h-screen flex">
        <Sidebar />
        <div className="flex-1 lg:ml-56 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex">
        <Sidebar />
        <div className="flex-1 lg:ml-56 flex flex-col">
          <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col items-center justify-center text-center">
            <h1 className="text-2xl font-bold text-foreground mb-2">Course not found</h1>
            <p className="text-muted-foreground mb-6">The course you're looking for doesn't exist or has been removed.</p>
            <button
              onClick={() => navigate("/courses")}
              className="h-11 px-6 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              Back to Courses
            </button>
          </main>
        </div>
      </div>
    );
  }

  const allLessons = course.modules.flatMap((m) => m.lessons);
  const firstAvailable = allLessons.find((l) => l.status === "available");

  const circumference = 2 * Math.PI * 58;
  const dashOffset = circumference - (course.progress / 100) * circumference;

  return (
    <div className="min-h-screen flex bg-glow">
      <Sidebar />

      <main className="flex-1 lg:ml-56 min-h-screen flex flex-col">
        <header className="flex items-center justify-between px-4 lg:px-6 sticky top-0 z-40 w-full bg-card/70 backdrop-blur-2xl h-14 lg:h-16 border-b border-border/40 gap-3">
          <div className="flex items-center gap-2 lg:gap-3">
            <button
              onClick={() => toggleSidebar()}
              className="lg:hidden p-2 -ml-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              onClick={openSearch}
              className="pl-9 lg:pl-10 pr-3 lg:pr-4 py-1.5 bg-muted/80 rounded-full text-sm w-48 sm:w-64 hover:bg-muted transition-all flex items-center gap-2 relative text-muted-foreground border border-transparent hover:border-border/60"
            >
              <Search className="absolute left-3 w-4 h-4" />
              <span className="flex-1 text-left truncate">Search lessons...</span>
              <kbd className="hidden md:inline-flex h-4 items-center rounded border border-border bg-card px-1 font-mono text-[10px]">⌘K</kbd>
            </button>
          </div>
          <div className="flex items-center gap-2 lg:gap-3">
            <button className="p-2 text-muted-foreground hover:bg-muted rounded-full transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <UserAvatar />
          </div>
        </header>

        <PageTransition className="flex-1 px-4 sm:px-6 lg:px-12 py-6 lg:py-12 space-y-8 lg:space-y-12 max-w-7xl mx-auto w-full">
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <FadeUp className="lg:col-span-7 space-y-6">
              <nav className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase tracking-widest">
                <span
                  className="cursor-pointer hover:text-foreground transition-colors"
                  onClick={() => navigate("/courses")}
                >
                  {course.category || "Courses"}
                </span>
                <ChevronRight className="w-2.5 h-2.5" />
                <span className="text-primary">{course.title.split(" ").slice(0, 2).join(" ")}</span>
              </nav>

              <h2 className="font-display text-2xl sm:text-3xl lg:text-5xl font-semibold leading-[1.1] tracking-tight text-foreground">
                {course.title}
              </h2>

              {course.description && (
                <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl">
                  {course.description}
                </p>
              )}

              {/* Stats */}
              <div className="flex flex-wrap gap-8 pt-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center text-primary">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Total Duration</p>
                    <p className="text-sm font-semibold text-foreground">{formatDuration(course.duration_minutes)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Content</p>
                    <p className="text-sm font-semibold text-foreground">{course.total_lessons} Lessons</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
                    <ClipboardCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Evaluation</p>
                    <p className="text-sm font-semibold text-foreground">{course.total_quizzes} Quizzes</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 lg:pt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                <MotionButton
                  onClick={() => {
                    if (firstAvailable) navigate(`/lesson/${firstAvailable.id}`);
                  }}
                  disabled={!firstAvailable}
                  className="bg-gradient-to-br from-primary to-primary-glow text-white px-6 lg:px-8 py-3 lg:py-4 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-glow disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Resume Learning
                  <Play className="w-5 h-5 fill-current" />
                </MotionButton>
                <button className="bg-muted text-foreground px-6 lg:px-8 py-3 lg:py-4 rounded-2xl font-bold hover:bg-muted/70 transition-colors">
                  Course Resources
                </button>
              </div>
            </FadeUp>

            <FadeUp delay={0.1} className="lg:col-span-5">
              <div
                role="button"
                tabIndex={0}
                className="relative rounded-3xl overflow-hidden aspect-video shadow-premium-lg group cursor-pointer"
                onClick={() => {
                  if (firstAvailable) navigate(`/lesson/${firstAvailable.id}`);
                }}
                onKeyDown={(e) => {
                  if ((e.key === "Enter" || e.key === " ") && firstAvailable) {
                    e.preventDefault();
                    navigate(`/lesson/${firstAvailable.id}`);
                  }
                }}
                aria-label={firstAvailable ? `Play next lesson: ${firstAvailable.title}` : "No next lesson"}
              >
                {course.image_url ? (
                  <img
                    src={course.image_url}
                    alt={course.title}
                    decoding="async"
                    width={480}
                    height={360}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary/20 via-accent to-muted flex items-center justify-center">
                    <span className="font-display text-5xl font-semibold text-primary/20">
                      {course.title.charAt(0)}
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end p-8">
                  <div className="flex items-center gap-4 text-white">
                    <div className="w-12 h-12 rounded-full backdrop-blur-xl bg-white/15 flex items-center justify-center border border-white/25 group-hover:scale-110 transition-transform shadow-glow">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </div>
                    <div>
                      <p className="text-xs font-medium opacity-80">Next Lesson</p>
                      <p className="font-bold">
                        {firstAvailable
                          ? `${firstAvailable.display_id || firstAvailable.position} - ${firstAvailable.title}`
                          : "All caught up!"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </FadeUp>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <FadeUp delay={0.12} className="lg:col-span-8 space-y-8">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-2xl font-semibold tracking-tight">Course Syllabus</h3>
                <button className="text-sm font-medium text-primary hover:underline">Expand All</button>
              </div>

              <div className="space-y-4">
                {course.modules.map((mod) => {
                  const isExpanded = expandedModule === mod.position;
                  return (
                    <div
                      key={mod.id}
                      className="bg-card rounded-2xl overflow-hidden shadow-premium transition-all border border-border/60 hover:border-primary/15"
                    >
                      <button
                        onClick={() => setExpandedModule(isExpanded ? 0 : mod.position)}
                        className="w-full p-6 flex items-center justify-between cursor-pointer"
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                              isExpanded
                                ? "bg-primary/10 text-primary"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {mod.position}
                          </div>
                          <div className="text-left">
                            <h4 className="font-semibold text-foreground">{mod.title}</h4>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {mod.lessons.length} Lessons • {formatDuration(mod.duration_minutes)}
                            </p>
                          </div>
                        </div>
                        {isExpanded
                          ? <ChevronUp className="w-5 h-5 text-muted-foreground" />
                          : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
                      </button>

                      <AnimatePresence initial={false}>
                        {isExpanded && mod.lessons.length > 0 && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 320, damping: 32 }}
                            className="overflow-hidden"
                          >
                            <div className="px-6 pb-6 space-y-1">
                              {mod.lessons.map((lesson) => (
                                <button
                                  key={lesson.id}
                                  type="button"
                                  disabled={lesson.status === "locked"}
                                  onClick={() => {
                                    if (lesson.status !== "locked") navigate(`/lesson/${lesson.id}`);
                                  }}
                                  className={`w-full flex items-center justify-between p-3 rounded-xl transition-colors text-left ${
                                    lesson.status === "locked" ? "cursor-not-allowed" : "cursor-pointer"
                                  } ${
                                    lesson.status === "completed"
                                      ? "bg-primary/5 border-l-4 border-primary"
                                      : lesson.status === "available"
                                      ? "hover:bg-muted/50"
                                      : ""
                                  }`}
                                >
                                  <div className="flex items-center gap-4">
                                    {lesson.status === "completed" ? (
                                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                                    ) : lesson.status === "available" ? (
                                      <PlayCircle className="w-4 h-4 text-primary shrink-0" />
                                    ) : (
                                      <Lock className="w-4 h-4 text-muted-foreground/40 shrink-0" />
                                    )}
                                    <span
                                      className={`text-sm ${
                                        lesson.status === "completed"
                                          ? "font-semibold text-foreground"
                                          : lesson.status === "available"
                                          ? "font-medium text-foreground"
                                          : "font-medium text-muted-foreground/50"
                                      }`}
                                    >
                                      {lesson.display_id || lesson.position} - {lesson.title}
                                    </span>
                                  </div>
                                  <span
                                    className={`text-xs tabular-nums ${
                                      lesson.status === "completed"
                                        ? "text-primary font-bold"
                                        : lesson.status === "available"
                                        ? "text-muted-foreground"
                                        : "text-muted-foreground/30"
                                    }`}
                                  >
                                    {formatSeconds(lesson.duration_seconds)}
                                  </span>
                                </button>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </FadeUp>

            <FadeUp delay={0.18} className="lg:col-span-4 space-y-6">
              {course.instructor && (
                <div className="bg-muted/50 p-6 rounded-2xl space-y-4 border border-border/50 shadow-premium">
                  <h4 className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Instructor</h4>
                  <div className="flex items-center gap-4">
                    {course.instructor.image_url ? (
                      <img
                        src={course.instructor.image_url}
                        alt={course.instructor.name}
                        loading="lazy"
                        decoding="async"
                        width={48}
                        height={48}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                    )}
                    <div>
                      <p className="font-bold text-foreground">{course.instructor.name}</p>
                      {course.instructor.role && (
                        <p className="text-xs text-muted-foreground">{course.instructor.role}</p>
                      )}
                    </div>
                  </div>
                  {course.instructor.bio && (
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {course.instructor.bio}
                    </p>
                  )}
                </div>
              )}

              <div className="bg-card p-8 rounded-2xl shadow-premium flex flex-col items-center text-center space-y-4 border border-border/60">
                <div className="relative w-32 h-32">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
                    <circle
                      cx="64" cy="64" r="58" fill="transparent"
                      stroke="hsl(var(--accent))"
                      strokeWidth="8"
                    />
                    <motion.circle
                      cx="64" cy="64" r="58" fill="transparent"
                      stroke="hsl(var(--primary))"
                      strokeWidth="8"
                      strokeDasharray={circumference}
                      initial={{ strokeDashoffset: circumference }}
                      animate={{ strokeDashoffset: dashOffset }}
                      transition={{ type: "spring", stiffness: 60, damping: 18, delay: 0.2 }}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display text-2xl font-semibold text-foreground">{course.progress}%</span>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-tight">Completed</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-bold text-foreground">
                    {course.progress >= 75 ? "Almost there!" : course.progress >= 40 ? "You're on a roll!" : "Keep going!"}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    {course.lessons_completed} of {course.total_lessons} lessons completed.
                  </p>
                </div>
              </div>

              <div className="bg-primary/5 p-6 rounded-2xl border border-primary/10 relative overflow-hidden group shadow-premium">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-all" />
                <div className="relative space-y-3">
                  <div className="flex items-center gap-2 text-primary">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span className="text-[10px] uppercase font-bold tracking-widest">AI Course Guide</span>
                  </div>
                  <h4 className="font-bold text-sm text-foreground">Personalized Tip</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed italic">
                    "Students who completed Module 2 before attempting the State Management project scored 34% higher on the final quiz."
                  </p>
                </div>
              </div>
            </FadeUp>
          </section>
        </PageTransition>

        <footer className="flex flex-col md:flex-row justify-between items-center px-4 sm:px-6 lg:px-12 gap-4 w-full py-6 mt-auto bg-card/80 border-t border-border/40">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">© 2024 Lumina Learning. Powered by AI.</p>
          <div className="flex gap-8">
            <a href="#" className="text-xs uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Privacy Policy</a>
            <a href="#" className="text-xs uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Terms of Service</a>
            <a href="#" className="text-xs uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">API Status</a>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default CoursePage;
