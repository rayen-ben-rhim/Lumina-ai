import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ChevronLeft, ChevronRight, CheckCircle2, Info, Sparkles, Send, Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";
import { FadeUp, MotionButton, PageTransition } from "@/components/motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { useLessonDetail, type LessonDetail } from "@/hooks/queries";

function extractYouTubeId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1);
    return u.searchParams.get("v");
  } catch {
    return null;
  }
}

type Tab = "summary" | "takeaways" | "notes";

const LessonPlayer = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: lesson, isLoading: loading } = useLessonDetail(id);
  const siblings = lesson?.siblings ?? [];
  const quizzes = lesson?.quizzes ?? [];
  const aiNotes = lesson?.aiNotes ?? [];
  const completed = lesson?.completed ?? false;

  const [currentQuiz, setCurrentQuiz] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answeredQuestions, setAnsweredQuestions] = useState<Record<number, number>>({});
  const [activeTab, setActiveTab] = useState<Tab>("summary");
  const [aiInput, setAiInput] = useState("");

  // Reset quiz state when navigating between lessons
  useEffect(() => {
    setCurrentQuiz(0);
    setSelectedAnswer(null);
    setAnsweredQuestions({});
  }, [id]);

  const markCompleted = async () => {
    if (!user || !id || completed) return;

    await supabase.from("lesson_progress").upsert(
      {
        user_id: user.id,
        lesson_id: id,
        status: "completed",
        completed_at: new Date().toISOString(),
      } as never,
      { onConflict: "user_id,lesson_id" }
    );

    // Reflect completion in the lesson cache immediately, and mark related
    // caches stale so course/dashboard progress refresh on next visit.
    queryClient.setQueryData<LessonDetail | null>(
      ["lesson", id, user.id],
      (prev) => (prev ? { ...prev, completed: true } : prev)
    );
    queryClient.invalidateQueries({ queryKey: ["course"] });
    queryClient.invalidateQueries({ queryKey: ["enrollments", user.id] });
    queryClient.invalidateQueries({ queryKey: ["learning-stats", user.id] });
    queryClient.invalidateQueries({ queryKey: ["recent-activity", user.id] });
  };

  const handleSubmitAnswer = async () => {
    if (selectedAnswer === null || !user) return;
    setAnsweredQuestions((prev) => ({ ...prev, [currentQuiz]: selectedAnswer }));

    const quiz = quizzes[currentQuiz];
    if (quiz) {
      await supabase.from("quiz_attempts").insert({
        user_id: user.id,
        question_id: quiz.id,
        selected_index: selectedAnswer,
        is_correct: selectedAnswer === quiz.correct_index,
      } as never);
      queryClient.invalidateQueries({ queryKey: ["learning-stats", user.id] });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <TopBar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <TopBar />
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Lesson not found</h1>
          <p className="text-muted-foreground mb-6">This lesson doesn't exist or has been removed.</p>
          <button onClick={() => navigate(-1)} className="h-11 px-6 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const currentIndex = siblings.findIndex((s) => s.id === lesson.id);
  const prevLesson = currentIndex > 0 ? siblings[currentIndex - 1] : null;
  const nextLesson = currentIndex < siblings.length - 1 ? siblings[currentIndex + 1] : null;

  const quiz = quizzes[currentQuiz];
  const isAnswered = currentQuiz in answeredQuestions;

  const youtubeId = lesson.video_url ? extractYouTubeId(lesson.video_url) : null;

  return (
    <div className="min-h-screen flex flex-col bg-glow">
      <TopBar />

      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 lg:py-6 max-w-[1200px] mx-auto w-full">
        <PageTransition>
        <div className="text-xs font-medium uppercase tracking-wider mb-4">
          <span
            className="text-muted-foreground cursor-pointer hover:text-foreground transition-colors"
            onClick={() => navigate(`/courses/${lesson.course_slug}`)}
          >
            {lesson.course_title}
          </span>
          <span className="text-muted-foreground mx-1.5">›</span>
          <span className="text-primary">{lesson.module_title}</span>
        </div>

        <FadeUp className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4 lg:mb-6">
          <div>
            <h1 className="font-display text-xl sm:text-2xl lg:text-3xl font-semibold text-foreground leading-tight text-balance max-w-lg tracking-tight">
              {lesson.display_id ? `${lesson.display_id}: ` : ""}{lesson.title}
            </h1>
            <AnimatePresence>
              {completed && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, y: 4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="flex items-center gap-1.5 mt-2 text-primary"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 15 }}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </motion.div>
                  <span className="text-sm font-medium">Completed — nice work!</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => prevLesson && navigate(`/lesson/${prevLesson.id}`)}
              disabled={!prevLesson}
              className="h-9 lg:h-10 px-3 lg:px-4 rounded-xl bg-card border border-border text-xs lg:text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Previous</span>
            </button>
            <MotionButton
              onClick={() => nextLesson && navigate(`/lesson/${nextLesson.id}`)}
              disabled={!nextLesson}
              className="h-9 lg:h-10 px-3 lg:px-4 rounded-xl bg-primary text-primary-foreground text-xs lg:text-sm font-medium flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed shadow-glow"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4" />
            </MotionButton>
          </div>
        </FadeUp>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
          <div>
            <FadeUp delay={0.08}>
              <div className="relative rounded-3xl overflow-hidden bg-foreground/95 aspect-video shadow-premium-lg">
                {youtubeId ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
                    title={lesson.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <p className="text-sm text-card/50">No video available for this lesson</p>
                  </div>
                )}
              </div>
            </FadeUp>

            {!completed && (
              <MotionButton
                onClick={markCompleted}
                className="mt-4 w-full h-11 rounded-xl bg-gradient-to-r from-primary to-primary-glow text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2 shadow-glow"
              >
                <CheckCircle2 className="w-4 h-4" />
                Mark as Completed
              </MotionButton>
            )}

            <FadeUp delay={0.12} className="mt-6 border-b border-border flex gap-6 relative">
              {([
                { key: "summary" as Tab, label: "Summary" },
                { key: "takeaways" as Tab, label: "Key Takeaways" },
                { key: "notes" as Tab, label: "AI Notes", icon: Sparkles },
              ]).map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative pb-3 text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    activeTab === tab.key
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.icon && <tab.icon className="w-3.5 h-3.5" />}
                  {tab.label}
                  {activeTab === tab.key && (
                    <motion.span
                      layoutId="lesson-tab"
                      className="absolute left-0 right-0 -bottom-px h-0.5 bg-primary rounded-full"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                </button>
              ))}
            </FadeUp>

            <FadeUp delay={0.16} className="mt-6">
              {activeTab === "summary" && (
                <div className="bg-card rounded-2xl border border-border/80 p-6 shadow-premium">
                  <h3 className="font-display text-base font-semibold text-foreground mb-3 tracking-tight">Lesson Summary</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {lesson.summary || "No summary available yet. Watch the video to learn about this topic."}
                  </p>
                </div>
              )}

              {activeTab === "takeaways" && (
                <div className="bg-card rounded-2xl border border-border/80 p-6 shadow-premium">
                  <h3 className="font-display text-base font-semibold text-foreground mb-3 tracking-tight">Key Takeaways</h3>
                  {lesson.takeaways && lesson.takeaways.length > 0 ? (
                    <ul className="space-y-3">
                      {lesson.takeaways.map((t, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <span className="text-sm text-muted-foreground leading-relaxed">{t}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">No key takeaways available yet.</p>
                  )}
                </div>
              )}

              {activeTab === "notes" && (
                <div className="bg-card rounded-2xl border border-border/80 p-6 shadow-premium">
                  <div className="flex items-center gap-1.5 mb-3">
                    <Sparkles className="w-4 h-4 text-primary" />
                    <h3 className="font-display text-base font-semibold text-foreground tracking-tight">AI-Generated Notes</h3>
                  </div>
                  {aiNotes.length > 0 ? (
                    <div className="space-y-3 text-sm text-muted-foreground">
                      {aiNotes.map((note, i) => (
                        <p key={i}>
                          {note.time_range && (
                            <strong className="text-foreground">{note.time_range}</strong>
                          )}
                          {note.time_range ? " — " : ""}{note.content}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No AI notes yet. Notes will be generated as you progress through your courses.
                    </p>
                  )}
                </div>
              )}
            </FadeUp>
          </div>

          <div className="space-y-5">
            {quizzes.length > 0 ? (
              <FadeUp delay={0.1} className="bg-card rounded-2xl border border-border/80 p-5 shadow-premium">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-primary">Knowledge Check</p>
                  <p className="text-xs text-muted-foreground">Question {currentQuiz + 1} of {quizzes.length}</p>
                </div>

                <h3 className="text-sm font-bold text-foreground mb-4 leading-snug">{quiz.question}</h3>

                <div className="space-y-2.5">
                  {quiz.options.map((opt: string, i: number) => {
                    const isSelected = selectedAnswer === i;
                    const isCorrect = isAnswered && i === quiz.correct_index;
                    const isWrong = isAnswered && answeredQuestions[currentQuiz] === i && i !== quiz.correct_index;

                    return (
                      <button
                        key={i}
                        onClick={() => !isAnswered && setSelectedAnswer(i)}
                        disabled={isAnswered}
                        className={`w-full text-left p-3 rounded-xl border text-sm transition-all flex items-start gap-2.5 ${
                          isCorrect
                            ? "border-green-400 bg-green-50 text-foreground"
                            : isWrong
                            ? "border-destructive/40 bg-red-50 text-foreground"
                            : isSelected
                            ? "border-primary bg-accent text-foreground ring-2 ring-primary/20"
                            : "border-border text-foreground hover:border-primary/30 hover:bg-muted/50"
                        }`}
                      >
                        <div className={`w-4 h-4 rounded-full border-2 shrink-0 mt-0.5 flex items-center justify-center ${
                          isSelected || isCorrect ? "border-primary" : "border-muted-foreground/30"
                        }`}>
                          {(isSelected || isCorrect) && (
                            <div className="w-2 h-2 rounded-full bg-primary" />
                          )}
                        </div>
                        <span className={isCorrect ? "font-semibold" : ""}>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {!isAnswered ? (
                  <MotionButton
                    onClick={handleSubmitAnswer}
                    disabled={selectedAnswer === null}
                    className="w-full mt-4 h-11 rounded-xl bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Submit Answer
                  </MotionButton>
                ) : (
                  <MotionButton
                    onClick={() => {
                      if (currentQuiz < quizzes.length - 1) {
                        setCurrentQuiz(currentQuiz + 1);
                        setSelectedAnswer(null);
                      }
                    }}
                    disabled={currentQuiz >= quizzes.length - 1}
                    className="w-full mt-4 h-11 rounded-xl bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-40"
                  >
                    {currentQuiz < quizzes.length - 1 ? "Next Question" : "Quiz Complete!"}
                  </MotionButton>
                )}

                <div className="flex items-start gap-2 mt-3 p-3 rounded-xl bg-muted">
                  <Info className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground">
                    {Object.keys(answeredQuestions).length} of {quizzes.length} answered
                  </p>
                </div>
              </FadeUp>
            ) : (
              <FadeUp delay={0.1} className="bg-card rounded-2xl border border-border/80 p-5 shadow-premium">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-primary mb-3">Knowledge Check</p>
                <p className="text-sm text-muted-foreground">No quiz questions for this lesson.</p>
              </FadeUp>
            )}

            <FadeUp delay={0.18} className="bg-foreground rounded-2xl p-5 shadow-premium-lg">
              <div className="flex items-center gap-1.5 mb-2">
                <Sparkles className="w-3.5 h-3.5 text-primary-foreground/70" />
                <p className="text-[10px] font-semibold uppercase tracking-wider text-primary-foreground/70">AI Tutor Online</p>
              </div>
              <p className="text-sm text-primary-foreground/90 leading-relaxed mb-4">
                Have questions about this lesson? Ask Lumina AI for help.
              </p>
              <div className="relative">
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder="Ask Lumina AI..."
                  className="w-full h-10 pl-4 pr-10 rounded-xl bg-primary-foreground/10 border border-primary-foreground/10 text-sm text-primary-foreground placeholder:text-primary-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary-foreground/20"
                />
                <button className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg bg-primary flex items-center justify-center hover:opacity-90 transition-opacity">
                  <Send className="w-3.5 h-3.5 text-primary-foreground" />
                </button>
              </div>
            </FadeUp>

            <FadeUp delay={0.22} className="bg-card rounded-2xl border border-border/80 p-5 shadow-premium">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                {lesson.module_title}
              </p>
              <div className="space-y-1">
                {siblings.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => navigate(`/lesson/${s.id}`)}
                    className={`relative w-full text-left p-2.5 rounded-xl text-sm transition-colors ${
                      s.id === lesson.id
                        ? "text-primary font-semibold"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    {s.id === lesson.id && (
                      <motion.span
                        layoutId="sibling-lesson"
                        className="absolute inset-0 rounded-xl bg-primary/10"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10">{s.title}</span>
                  </button>
                ))}
              </div>
            </FadeUp>
          </div>
        </div>

        <Footer />
        </PageTransition>
      </main>
    </div>
  );
};

export default LessonPlayer;
