import { Plus, Loader2, BookOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import HeroBanner from "@/components/HeroBanner";
import CourseCard from "@/components/CourseCard";
import QuickStats from "@/components/QuickStats";
import RecentActivity from "@/components/RecentActivity";
import Footer from "@/components/Footer";
import { useImportModal } from "@/components/ImportModal";
import { FadeUp, StaggerContainer, StaggerItem, MotionButton, PageTransition } from "@/components/motion";
import { useEnrollments, usePrefetchCourse } from "@/hooks/queries";

const Index = () => {
  const navigate = useNavigate();
  const { openImport } = useImportModal();
  const { data: enrollments, isLoading: loading } = useEnrollments();
  const prefetchCourse = usePrefetchCourse();
  const courses = (enrollments ?? []).slice(0, 6);

  return (
    <div className="min-h-screen flex bg-glow">
      <Sidebar />

      <div className="flex-1 lg:ml-56 flex flex-col">
        <TopBar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <PageTransition>
            <FadeUp>
              <HeroBanner />
            </FadeUp>

            <div className="mt-6 lg:mt-8 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
              <div>
                <FadeUp delay={0.08} className="flex items-center justify-between mb-5">
                  <h3 className="font-display text-xl font-semibold text-foreground tracking-tight">My Courses</h3>
                  <button onClick={() => navigate("/courses")} className="text-sm font-medium text-primary hover:underline">
                    View All →
                  </button>
                </FadeUp>

                {loading ? (
                  <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-6 h-6 text-primary animate-spin" />
                  </div>
                ) : courses.length === 0 ? (
                  <FadeUp delay={0.1}>
                    <div className="rounded-3xl border border-dashed border-border bg-card/60 p-12 text-center shadow-premium">
                      <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                        <BookOpen className="w-7 h-7 text-primary" />
                      </div>
                      <h4 className="font-display text-lg font-semibold text-foreground mb-2">Your library is empty</h4>
                      <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-5">
                        Paste a YouTube playlist and watch it transform into a beautiful, structured course.
                      </p>
                      <MotionButton
                        onClick={openImport}
                        className="inline-flex items-center gap-2 h-11 px-6 rounded-xl bg-gradient-to-r from-primary to-primary-glow text-white text-sm font-semibold shadow-glow"
                      >
                        <Plus className="w-4 h-4" />
                        Import your first playlist
                      </MotionButton>
                    </div>
                  </FadeUp>
                ) : (
                  <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5" delay={0.1}>
                    {courses.map((c) => (
                      <StaggerItem key={c.id}>
                        <button
                          type="button"
                          className="w-full text-left cursor-pointer"
                          onClick={() => navigate(`/courses/${c.slug}`)}
                          onMouseEnter={() => prefetchCourse(c.slug)}
                          onFocus={() => prefetchCourse(c.slug)}
                          aria-label={`Open course ${c.title}`}
                        >
                          <CourseCard
                            image={c.image_url || ""}
                            title={c.title}
                            level={c.level || "Beginner"}
                            completed={c.lessons_completed}
                            total={c.total_lessons}
                            progress={c.progress}
                          />
                        </button>
                      </StaggerItem>
                    ))}
                    <StaggerItem>
                      <motion.button
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={openImport}
                        className="w-full h-full min-h-[220px] bg-card rounded-2xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-2 text-muted-foreground hover:border-primary hover:text-primary hover:bg-accent/30 transition-colors shadow-premium"
                      >
                        <Plus className="w-8 h-8" />
                        <span className="text-sm font-medium">Convert another playlist</span>
                      </motion.button>
                    </StaggerItem>
                  </StaggerContainer>
                )}
              </div>

              <div className="space-y-5">
                <FadeUp delay={0.15}>
                  <QuickStats />
                </FadeUp>
                <FadeUp delay={0.22}>
                  <RecentActivity />
                </FadeUp>
              </div>
            </div>

            <Footer />
          </PageTransition>
        </main>
      </div>
    </div>
  );
};

export default Index;
