import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Bell, Menu, User, Sparkles, Heart, ArrowRight, Upload, Loader2 } from "lucide-react";
import Sidebar, { useSidebarToggle } from "@/components/Sidebar";
import Footer from "@/components/Footer";
import UserAvatar from "@/components/UserAvatar";
import { useSearchModal } from "@/components/SearchModal";
import { useImportModal } from "@/components/ImportModal";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";

const filters = ["All", "In Progress", "Completed", "Favorites"] as const;
type Filter = (typeof filters)[number];

interface DisplayCourse {
  slug: string;
  title: string;
  image_url: string | null;
  category: string | null;
  is_ai_enhanced: boolean;
  total_lessons: number;
  instructor_name: string | null;
  progress: number;
  lessons_completed: number;
  is_favorite: boolean;
  completed_at: string | null;
}

const CoursesPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { openSearch } = useSearchModal();
  const { openImport } = useImportModal();
  const { toggleSidebar } = useSidebarToggle();
  const [activeFilter, setActiveFilter] = useState<Filter>("All");
  const [courses, setCourses] = useState<DisplayCourse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    async function load() {
      const { data: enrollments } = await supabase
        .from("enrollments")
        .select(`
          progress, lessons_completed, is_favorite, completed_at,
          courses (
            slug, title, image_url, category, is_ai_enhanced, total_lessons,
            instructor:instructors ( name )
          )
        `)
        .eq("user_id", user!.id)
        .order("last_accessed_at", { ascending: false });

      if (enrollments) {
        const mapped: DisplayCourse[] = enrollments
          .filter((e: any) => e.courses)
          .map((e: any) => ({
            slug: e.courses.slug,
            title: e.courses.title,
            image_url: e.courses.image_url,
            category: e.courses.category,
            is_ai_enhanced: e.courses.is_ai_enhanced,
            total_lessons: e.courses.total_lessons,
            instructor_name: e.courses.instructor?.name ?? null,
            progress: e.progress ?? 0,
            lessons_completed: e.lessons_completed ?? 0,
            is_favorite: e.is_favorite ?? false,
            completed_at: e.completed_at ?? null,
          }));
        setCourses(mapped);
      }
      setLoading(false);
    }

    load();
  }, [user]);

  const filtered = courses.filter((c) => {
    if (activeFilter === "All") return true;
    if (activeFilter === "In Progress") return c.progress > 0 && c.completed_at === null;
    if (activeFilter === "Completed") return c.completed_at !== null;
    if (activeFilter === "Favorites") return c.is_favorite;
    return true;
  });

  return (
    <div className="min-h-screen flex">
      <Sidebar />

      <div className="flex-1 lg:ml-56 flex flex-col bg-background">
        {/* Top bar */}
        <header className="h-14 lg:h-16 border-b border-border/50 bg-card/80 backdrop-blur-xl flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30 gap-3">
          <button
            onClick={() => toggleSidebar()}
            className="lg:hidden p-2 -ml-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1 max-w-md">
            <button
              onClick={openSearch}
              className="w-full h-9 lg:h-10 pl-9 lg:pl-10 pr-3 lg:pr-4 rounded-lg bg-muted text-sm text-muted-foreground text-left flex items-center gap-2 hover:bg-muted/80 transition-colors relative"
            >
              <Search className="absolute left-3 w-4 h-4 text-muted-foreground" />
              <span className="flex-1 truncate hidden sm:inline">Search your library...</span>
              <span className="flex-1 truncate sm:hidden">Search...</span>
              <kbd className="hidden md:inline-flex h-5 items-center gap-1 rounded border border-border bg-card px-1.5 font-mono text-[10px] font-medium text-muted-foreground">⌘K</kbd>
            </button>
          </div>
          <div className="flex items-center gap-2 lg:gap-4">
            <button className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <div className="hidden sm:block"><UserAvatar /></div>
            <div className="sm:hidden"><UserAvatar /></div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {/* Header + Filters */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 lg:mb-8 animate-fade-in-up">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground tracking-tight">My Courses</h1>
              <p className="mt-1 sm:mt-2 text-muted-foreground text-sm lg:text-[15px]">
                Continue where you left off or explore your saved curriculum.
              </p>
            </div>

            <div className="flex items-center gap-1 bg-muted rounded-full p-1 overflow-x-auto no-scrollbar">
              {filters.map((f) => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`px-3 lg:px-4 py-1.5 lg:py-2 rounded-full text-xs lg:text-sm font-medium transition-all whitespace-nowrap ${
                    activeFilter === f
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-6 h-6 text-primary animate-spin" />
            </div>
          ) : (
            <>
              {/* Course Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
                {filtered.map((course, i) => (
                  <div
                    key={course.slug}
                    onClick={() => navigate(`/courses/${course.slug}`)}
                    className="bg-card rounded-2xl border border-border overflow-hidden cursor-pointer group hover:shadow-xl hover:shadow-black/5 hover:-translate-y-0.5 transition-all duration-200 animate-fade-in-up"
                    style={{ animationDelay: `${80 + i * 60}ms` }}
                  >
                    {/* Image */}
                    <div className="relative h-44 overflow-hidden">
                      {course.image_url ? (
                        <img
                          src={course.image_url}
                          alt={course.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full bg-muted flex items-center justify-center">
                          <span className="text-3xl font-bold text-muted-foreground/30">
                            {course.title.charAt(0)}
                          </span>
                        </div>
                      )}

                      {course.is_ai_enhanced && (
                        <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm">
                          <Sparkles className="w-3 h-3 text-primary" />
                          <span className="text-[10px] font-bold uppercase tracking-wider text-foreground">AI Enhanced</span>
                        </div>
                      )}

                      {course.is_favorite && (
                        <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center">
                          <Heart className="w-4 h-4 text-red-500 fill-red-500" />
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-5">
                      {course.category && (
                        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-primary mb-2">
                          {course.category}
                        </p>
                      )}
                      <h3 className="text-base font-semibold text-foreground leading-snug mb-3">
                        {course.title}
                      </h3>

                      {/* Instructor */}
                      {course.instructor_name && (
                        <div className="flex items-center gap-2.5 mb-4">
                          <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center shrink-0">
                            <User className="w-3.5 h-3.5 text-muted-foreground" />
                          </div>
                          <span className="text-sm text-muted-foreground">{course.instructor_name}</span>
                        </div>
                      )}

                      {/* Progress */}
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-muted-foreground font-medium">
                          {course.completed_at
                            ? "Completed"
                            : `${course.lessons_completed}/${course.total_lessons} Lessons`}
                        </span>
                        <span className="font-semibold text-foreground">{course.progress}%</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all duration-500"
                          style={{ width: `${course.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {filtered.length === 0 && (
                <div className="text-center py-16">
                  <p className="text-muted-foreground">
                    {activeFilter === "All"
                      ? "You haven't enrolled in any courses yet."
                      : `No ${activeFilter.toLowerCase()} courses.`}
                  </p>
                </div>
              )}
            </>
          )}

          {/* Bottom Row — AI + Import */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6 mt-6">
            {/* Ask Lumina AI */}
            <div className="bg-accent/60 rounded-2xl border border-primary/10 p-6 flex flex-col justify-between animate-fade-in-up" style={{ animationDelay: "400ms" }}>
              <div>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Sparkles className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Ask Lumina AI</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Need help organizing your study path? I can analyze your progress and suggest what to tackle next.
                </p>
              </div>
              <button className="mt-5 flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
                Start Consultation
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Import Content */}
            <div
              onClick={openImport}
              className="rounded-2xl border-2 border-dashed border-border p-6 flex flex-col items-center justify-center text-center hover:border-primary hover:bg-accent/30 transition-colors cursor-pointer animate-fade-in-up" style={{ animationDelay: "480ms" }}
            >
              <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-4">
                <Upload className="w-6 h-6 text-muted-foreground" />
              </div>
              <h3 className="text-base font-semibold text-foreground mb-1.5">Import Content</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Paste a YouTube playlist URL or upload a PDF syllabus.
              </p>
            </div>
          </div>

          <Footer />
        </main>
      </div>
    </div>
  );
};

export default CoursesPage;
