import { useEffect, useState } from "react";
import { Plus, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import HeroBanner from "@/components/HeroBanner";
import CourseCard from "@/components/CourseCard";
import QuickStats from "@/components/QuickStats";
import RecentActivity from "@/components/RecentActivity";
import Footer from "@/components/Footer";
import { useImportModal } from "@/components/ImportModal";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";

interface DisplayCourse {
  id: string;
  slug: string;
  title: string;
  image_url: string | null;
  level: string | null;
  total_lessons: number;
  progress: number;
  lessons_completed: number;
}

const LEVEL_COLORS: Record<string, string> = {
  Beginner: "bg-blue-600",
  Intermediate: "bg-emerald-600",
  Advanced: "bg-orange-600",
};

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { openImport } = useImportModal();
  const [courses, setCourses] = useState<DisplayCourse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    async function fetchCourses() {
      const { data: enrollments } = await supabase
        .from("enrollments")
        .select("course_id, progress, lessons_completed, courses ( id, slug, title, image_url, level, total_lessons )")
        .eq("user_id", user!.id)
        .order("last_accessed_at", { ascending: false })
        .limit(6);

      if (enrollments) {
        const mapped: DisplayCourse[] = enrollments
          .filter((e: any) => e.courses)
          .map((e: any) => ({
            id: e.courses.id,
            slug: e.courses.slug,
            title: e.courses.title,
            image_url: e.courses.image_url,
            level: e.courses.level,
            total_lessons: e.courses.total_lessons,
            progress: e.progress ?? 0,
            lessons_completed: e.lessons_completed ?? 0,
          }));
        setCourses(mapped);
      }
      setLoading(false);
    }

    fetchCourses();
  }, [user]);

  return (
    <div className="min-h-screen flex">
      <Sidebar />

      <div className="flex-1 lg:ml-56 flex flex-col">
        <TopBar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="animate-fade-in-up">
            <HeroBanner />
          </div>

          <div className="mt-6 lg:mt-8 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
            {/* Left column */}
            <div>
              <div className="flex items-center justify-between mb-5" style={{ animationDelay: "100ms" }}>
                <h3 className="text-lg font-semibold text-foreground">My Courses</h3>
                <button onClick={() => navigate("/courses")} className="text-sm font-medium text-primary hover:underline">View All →</button>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-6 h-6 text-primary animate-spin" />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  {courses.map((c, i) => (
                    <div key={c.id} className="animate-fade-in-up cursor-pointer" style={{ animationDelay: `${150 + i * 80}ms` }} onClick={() => navigate(`/courses/${c.slug}`)}>
                      <CourseCard
                        image={c.image_url || ""}
                        title={c.title}
                        level={c.level || "Beginner"}
                        levelColor={LEVEL_COLORS[c.level || "Beginner"] || "bg-blue-600"}
                        completed={c.lessons_completed}
                        total={c.total_lessons}
                        progress={c.progress}
                      />
                    </div>
                  ))}
                  <div className="animate-fade-in-up" style={{ animationDelay: `${150 + courses.length * 80}ms` }}>
                    <button
                      onClick={openImport}
                      className="w-full h-full min-h-[220px] bg-card rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-2 text-muted-foreground hover:border-primary hover:text-primary transition-colors active:scale-[0.98]"
                    >
                      <Plus className="w-8 h-8" />
                      <span className="text-sm font-medium">Convert another playlist</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right column */}
            <div className="space-y-5">
              <div className="animate-fade-in-up" style={{ animationDelay: "200ms" }}>
                <QuickStats />
              </div>
              <div className="animate-fade-in-up" style={{ animationDelay: "300ms" }}>
                <RecentActivity />
              </div>
            </div>
          </div>

          <Footer />
        </main>
      </div>
    </div>
  );
};

export default Index;
