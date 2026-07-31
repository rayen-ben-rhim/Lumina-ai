import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Bell, Menu, User, Sparkles, Heart, ArrowRight, Upload, Loader2, BookOpen } from "lucide-react";
import { motion } from "framer-motion";
import Sidebar, { useSidebarToggle } from "@/components/Sidebar";
import Footer from "@/components/Footer";
import UserAvatar from "@/components/UserAvatar";
import { useSearchModal } from "@/components/SearchModal";
import { useImportModal } from "@/components/ImportModal";
import { FadeUp, StaggerContainer, StaggerItem, PageTransition, MotionButton } from "@/components/motion";
import { useEnrollments, usePrefetchCourse } from "@/hooks/queries";
import { thumbSrcSet } from "@/lib/utils";

const filters = ["All", "In Progress", "Completed", "Favorites"] as const;
type Filter = (typeof filters)[number];

const CoursesPage = () => {
  const navigate = useNavigate();
  const { openSearch } = useSearchModal();
  const { openImport } = useImportModal();
  const { toggleSidebar } = useSidebarToggle();
  const [activeFilter, setActiveFilter] = useState<Filter>("All");
  const { data: enrollments, isLoading: loading } = useEnrollments();
  const prefetchCourse = usePrefetchCourse();
  const courses = enrollments ?? [];

  const filtered = courses.filter((c) => {
    if (activeFilter === "All") return true;
    if (activeFilter === "In Progress") return c.progress > 0 && c.completed_at === null;
    if (activeFilter === "Completed") return c.completed_at !== null;
    if (activeFilter === "Favorites") return c.is_favorite;
    return true;
  });

  return (
    <div className="min-h-screen flex bg-glow">
      <Sidebar />

      <div className="flex-1 lg:ml-56 flex flex-col bg-background/80">
        <header className="h-14 lg:h-16 border-b border-border/40 bg-card/70 backdrop-blur-2xl flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30 gap-3">
          <button
            onClick={() => toggleSidebar()}
            className="lg:hidden p-2 -ml-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1 max-w-md">
            <button
              onClick={openSearch}
              className="w-full h-9 lg:h-10 pl-9 lg:pl-10 pr-3 lg:pr-4 rounded-xl bg-muted/80 text-sm text-muted-foreground text-left flex items-center gap-2 hover:bg-muted transition-colors relative border border-transparent hover:border-border/60"
            >
              <Search className="absolute left-3 w-4 h-4 text-muted-foreground" />
              <span className="flex-1 truncate hidden sm:inline">Search your library...</span>
              <span className="flex-1 truncate sm:hidden">Search...</span>
              <kbd className="hidden md:inline-flex h-5 items-center gap-1 rounded-md border border-border bg-card px-1.5 font-mono text-[10px] font-medium text-muted-foreground shadow-sm">⌘K</kbd>
            </button>
          </div>
          <div className="flex items-center gap-2 lg:gap-4">
            <button className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <div className="hidden sm:block"><UserAvatar /></div>
            <div className="sm:hidden"><UserAvatar /></div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <PageTransition>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 lg:mb-8">
              <FadeUp>
                <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-foreground tracking-tight">
                  My Courses
                </h1>
                <p className="mt-1 sm:mt-2 text-muted-foreground text-sm lg:text-[15px]">
                  Continue where you left off or explore your saved curriculum.
                </p>
              </FadeUp>

              <FadeUp delay={0.08} className="flex items-center gap-1 bg-muted/80 rounded-full p-1 overflow-x-auto no-scrollbar relative">
                {filters.map((f) => (
                  <button
                    key={f}
                    onClick={() => setActiveFilter(f)}
                    className={`relative px-3 lg:px-4 py-1.5 lg:py-2 rounded-full text-xs lg:text-sm font-medium transition-colors whitespace-nowrap z-10 ${
                      activeFilter === f
                        ? "text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {activeFilter === f && (
                      <motion.span
                        layoutId="course-filter"
                        className="absolute inset-0 rounded-full bg-primary shadow-sm"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10">{f}</span>
                  </button>
                ))}
              </FadeUp>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-6 h-6 text-primary animate-spin" />
              </div>
            ) : (
              <>
                <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6" delay={0.1}>
                  {filtered.map((course) => (
                    <StaggerItem key={course.slug}>
                      <motion.div
                        whileHover={{ y: -4 }}
                        transition={{ type: "spring", stiffness: 400, damping: 28 }}
                        onClick={() => navigate(`/courses/${course.slug}`)}
                        onMouseEnter={() => prefetchCourse(course.slug)}
                        className="bg-card rounded-2xl border border-border/80 overflow-hidden cursor-pointer group shadow-premium hover:shadow-premium-lg transition-shadow"
                      >
                        <div className="relative h-44 overflow-hidden">
                          {course.image_url ? (
                            <img
                              {...thumbSrcSet(course.image_url)}
                              alt={course.title}
                              loading="lazy"
                              decoding="async"
                              width={480}
                              height={360}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-primary/15 via-accent to-muted flex items-center justify-center">
                              <span className="font-display text-3xl font-semibold text-primary/30">
                                {course.title.charAt(0)}
                              </span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />

                          {course.is_ai_enhanced && (
                            <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-card/90 backdrop-blur-sm shadow-sm">
                              <Sparkles className="w-3 h-3 text-primary" />
                              <span className="text-[10px] font-bold uppercase tracking-wider text-foreground">AI Enhanced</span>
                            </div>
                          )}

                          {course.is_favorite && (
                            <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-card/90 backdrop-blur-sm flex items-center justify-center shadow-sm">
                              <Heart className="w-4 h-4 text-red-500 fill-red-500" />
                            </div>
                          )}
                        </div>

                        <div className="p-5">
                          {course.category && (
                            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-primary mb-2">
                              {course.category}
                            </p>
                          )}
                          <h3 className="font-display text-base font-semibold text-foreground leading-snug mb-3 tracking-tight">
                            {course.title}
                          </h3>

                          {course.instructor_name && (
                            <div className="flex items-center gap-2.5 mb-4">
                              <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center shrink-0">
                                <User className="w-3.5 h-3.5 text-muted-foreground" />
                              </div>
                              <span className="text-sm text-muted-foreground">{course.instructor_name}</span>
                            </div>
                          )}

                          <div className="flex items-center justify-between text-sm mb-2">
                            <span className="text-muted-foreground font-medium">
                              {course.completed_at
                                ? "Completed"
                                : `${course.lessons_completed}/${course.total_lessons} Lessons`}
                            </span>
                            <span className="font-semibold text-foreground">{course.progress}%</span>
                          </div>
                          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                            <motion.div
                              className="h-full bg-gradient-to-r from-primary to-primary-glow rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${course.progress}%` }}
                              transition={{ type: "spring", stiffness: 80, damping: 20 }}
                            />
                          </div>
                        </div>
                      </motion.div>
                    </StaggerItem>
                  ))}
                </StaggerContainer>

                {filtered.length === 0 && (
                  <FadeUp>
                    <div className="text-center py-16 rounded-3xl border border-dashed border-border bg-card/50">
                      <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                        <BookOpen className="w-6 h-6 text-primary" />
                      </div>
                      <p className="text-muted-foreground mb-4">
                        {activeFilter === "All"
                          ? "You haven't enrolled in any courses yet."
                          : `No ${activeFilter.toLowerCase()} courses.`}
                      </p>
                      {activeFilter === "All" && (
                        <MotionButton
                          onClick={openImport}
                          className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold shadow-glow"
                        >
                          Import a playlist
                        </MotionButton>
                      )}
                    </div>
                  </FadeUp>
                )}
              </>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6 mt-6">
              <FadeUp delay={0.2} className="bg-accent/50 rounded-2xl border border-primary/10 p-6 flex flex-col justify-between shadow-premium">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                    <Sparkles className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-foreground mb-2 tracking-tight">Ask Lumina AI</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Need help organizing your study path? I can analyze your progress and suggest what to tackle next.
                  </p>
                </div>
                <button className="mt-5 flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
                  Start Consultation
                  <ArrowRight className="w-4 h-4" />
                </button>
              </FadeUp>

              <FadeUp delay={0.28}>
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={openImport}
                  className="h-full rounded-2xl border-2 border-dashed border-border p-6 flex flex-col items-center justify-center text-center hover:border-primary hover:bg-accent/30 transition-colors cursor-pointer shadow-premium"
                >
                  <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-4">
                    <Upload className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-foreground mb-1.5 tracking-tight">Import Content</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Paste a YouTube playlist URL or upload a PDF syllabus.
                  </p>
                </motion.div>
              </FadeUp>
            </div>

            <Footer />
          </PageTransition>
        </main>
      </div>
    </div>
  );
};

export default CoursesPage;
