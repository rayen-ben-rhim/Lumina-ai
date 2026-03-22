import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ChevronLeft, ChevronRight, CheckCircle2, Info, Sparkles, Send, Loader2,
} from "lucide-react";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";

interface LessonData {
  id: string;
  title: string;
  display_id: string | null;
  video_url: string | null;
  duration_seconds: number;
  summary: string | null;
  takeaways: string[] | null;
  module_id: string;
  module_title: string;
  module_position: number;
  course_id: string;
  course_title: string;
  course_slug: string;
}

interface SiblingLesson {
  id: string;
  title: string;
  position: number;
}

interface QuizQ {
  id: string;
  question: string;
  options: string[];
  correct_index: number;
}

interface AINote {
  time_range: string | null;
  content: string;
}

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

  const [lesson, setLesson] = useState<LessonData | null>(null);
  const [siblings, setSiblings] = useState<SiblingLesson[]>([]);
  const [quizzes, setQuizzes] = useState<QuizQ[]>([]);
  const [aiNotes, setAiNotes] = useState<AINote[]>([]);
  const [loading, setLoading] = useState(true);

  const [currentQuiz, setCurrentQuiz] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answeredQuestions, setAnsweredQuestions] = useState<Record<number, number>>({});
  const [activeTab, setActiveTab] = useState<Tab>("summary");
  const [aiInput, setAiInput] = useState("");
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (!id || !user) return;

    async function load() {
      setLoading(true);
      setCurrentQuiz(0);
      setSelectedAnswer(null);
      setAnsweredQuestions({});
      setCompleted(false);

      // Fetch lesson with module and course info
      const { data: lessonRow } = await supabase
        .from("lessons")
        .select(`
          id, title, display_id, video_url, duration_seconds, summary, takeaways,
          module:modules (
            id, title, position,
            course:courses ( id, title, slug )
          )
        `)
        .eq("id", id)
        .single();

      if (!lessonRow || !lessonRow.module) {
        setLoading(false);
        return;
      }

      const mod = lessonRow.module as any;
      const course = mod.course as any;

      setLesson({
        id: lessonRow.id,
        title: lessonRow.title,
        display_id: lessonRow.display_id,
        video_url: lessonRow.video_url,
        duration_seconds: lessonRow.duration_seconds,
        summary: lessonRow.summary,
        takeaways: lessonRow.takeaways as string[] | null,
        module_id: mod.id,
        module_title: mod.title,
        module_position: mod.position,
        course_id: course.id,
        course_title: course.title,
        course_slug: course.slug,
      });

      // Fetch sibling lessons in same module
      const { data: siblingRows } = await supabase
        .from("lessons")
        .select("id, title, position")
        .eq("module_id", mod.id)
        .order("position", { ascending: true });

      setSiblings(siblingRows ?? []);

      // Fetch quiz questions for this lesson
      const { data: quizRows } = await supabase
        .from("quiz_questions")
        .select("id, question, options, correct_index")
        .eq("lesson_id", id)
        .order("position", { ascending: true });

      setQuizzes(
        (quizRows ?? []).map((q: any) => ({
          id: q.id,
          question: q.question,
          options: q.options as string[],
          correct_index: q.correct_index,
        }))
      );

      // Fetch AI notes
      const { data: noteRows } = await supabase
        .from("ai_notes")
        .select("time_range, content")
        .eq("lesson_id", id)
        .eq("user_id", user!.id)
        .order("created_at", { ascending: true });

      setAiNotes(noteRows ?? []);

      // Check if already completed
      const { data: progressRow } = await supabase
        .from("lesson_progress")
        .select("status")
        .eq("user_id", user!.id)
        .eq("lesson_id", id)
        .single();

      if (progressRow?.status === "completed") {
        setCompleted(true);
      }

      setLoading(false);
    }

    load();
  }, [id, user]);

  const markCompleted = async () => {
    if (!user || !id || completed) return;

    await supabase.from("lesson_progress").upsert(
      {
        user_id: user.id,
        lesson_id: id,
        status: "completed",
        completed_at: new Date().toISOString(),
      },
      { onConflict: "user_id,lesson_id" }
    );

    setCompleted(true);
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
      });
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
    <div className="min-h-screen flex flex-col bg-background">
      <TopBar />

      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-4 lg:py-6 max-w-[1200px] mx-auto w-full">
        {/* Breadcrumb */}
        <div className="text-xs font-medium uppercase tracking-wider mb-4 animate-fade-in-up">
          <span
            className="text-muted-foreground cursor-pointer hover:text-foreground transition-colors"
            onClick={() => navigate(`/courses/${lesson.course_slug}`)}
          >
            {lesson.course_title}
          </span>
          <span className="text-muted-foreground mx-1.5">›</span>
          <span className="text-primary">{lesson.module_title}</span>
        </div>

        {/* Title + Nav */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4 lg:mb-6 animate-fade-in-up" style={{ animationDelay: "60ms" }}>
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground leading-tight text-balance max-w-lg">
              {lesson.display_id ? `${lesson.display_id}: ` : ""}{lesson.title}
            </h1>
            {completed && (
              <div className="flex items-center gap-1.5 mt-2 text-primary">
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-sm font-medium">Completed</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => prevLesson && navigate(`/lesson/${prevLesson.id}`)}
              disabled={!prevLesson}
              className="h-9 lg:h-10 px-3 lg:px-4 rounded-lg bg-card border border-border text-xs lg:text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors active:scale-[0.97] flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Previous</span>
            </button>
            <button
              onClick={() => nextLesson && navigate(`/lesson/${nextLesson.id}`)}
              disabled={!nextLesson}
              className="h-9 lg:h-10 px-3 lg:px-4 rounded-lg bg-primary text-primary-foreground text-xs lg:text-sm font-medium hover:opacity-90 transition-opacity active:scale-[0.97] flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
          {/* Left column */}
          <div>
            {/* Video Player */}
            <div
              className="relative rounded-2xl overflow-hidden bg-foreground/95 aspect-video animate-fade-in-up"
              style={{ animationDelay: "120ms" }}
            >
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

            {/* Mark as completed button */}
            {!completed && (
              <button
                onClick={markCompleted}
                className="mt-4 w-full h-11 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity active:scale-[0.97] flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                Mark as Completed
              </button>
            )}

            {/* Tabs */}
            <div className="mt-6 border-b border-border flex gap-6 animate-fade-in-up" style={{ animationDelay: "180ms" }}>
              {([
                { key: "summary" as Tab, label: "Summary" },
                { key: "takeaways" as Tab, label: "Key Takeaways" },
                { key: "notes" as Tab, label: "AI Notes", icon: Sparkles },
              ]).map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`pb-3 text-sm font-medium transition-colors flex items-center gap-1.5 border-b-2 -mb-px ${
                    activeTab === tab.key
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.icon && <tab.icon className="w-3.5 h-3.5" />}
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="mt-6 animate-fade-in-up" style={{ animationDelay: "240ms" }}>
              {activeTab === "summary" && (
                <div className="bg-card rounded-xl border border-border p-6">
                  <h3 className="text-base font-bold text-foreground mb-3">Lesson Summary</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {lesson.summary || "No summary available yet. Watch the video to learn about this topic."}
                  </p>
                </div>
              )}

              {activeTab === "takeaways" && (
                <div className="bg-card rounded-xl border border-border p-6">
                  <h3 className="text-base font-bold text-foreground mb-3">Key Takeaways</h3>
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
                <div className="bg-card rounded-xl border border-border p-6">
                  <div className="flex items-center gap-1.5 mb-3">
                    <Sparkles className="w-4 h-4 text-primary" />
                    <h3 className="text-base font-bold text-foreground">AI-Generated Notes</h3>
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
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-5">
            {/* Quiz */}
            {quizzes.length > 0 ? (
              <div className="bg-card rounded-xl border border-border p-5 animate-fade-in-up" style={{ animationDelay: "150ms" }}>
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
                        className={`w-full text-left p-3 rounded-lg border text-sm transition-all active:scale-[0.98] flex items-start gap-2.5 ${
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
                  <button
                    onClick={handleSubmitAnswer}
                    disabled={selectedAnswer === null}
                    className="w-full mt-4 h-11 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Submit Answer
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      if (currentQuiz < quizzes.length - 1) {
                        setCurrentQuiz(currentQuiz + 1);
                        setSelectedAnswer(null);
                      }
                    }}
                    disabled={currentQuiz >= quizzes.length - 1}
                    className="w-full mt-4 h-11 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity active:scale-[0.97] disabled:opacity-40"
                  >
                    {currentQuiz < quizzes.length - 1 ? "Next Question" : "Quiz Complete!"}
                  </button>
                )}

                <div className="flex items-start gap-2 mt-3 p-3 rounded-lg bg-muted">
                  <Info className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground">
                    {Object.keys(answeredQuestions).length} of {quizzes.length} answered
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-card rounded-xl border border-border p-5 animate-fade-in-up" style={{ animationDelay: "150ms" }}>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-primary mb-3">Knowledge Check</p>
                <p className="text-sm text-muted-foreground">No quiz questions for this lesson.</p>
              </div>
            )}

            {/* AI Tutor */}
            <div className="bg-foreground rounded-xl p-5 animate-fade-in-up" style={{ animationDelay: "300ms" }}>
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
                  className="w-full h-10 pl-4 pr-10 rounded-lg bg-primary-foreground/10 border border-primary-foreground/10 text-sm text-primary-foreground placeholder:text-primary-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary-foreground/20"
                />
                <button className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-md bg-primary flex items-center justify-center hover:opacity-90 transition-opacity active:scale-[0.95]">
                  <Send className="w-3.5 h-3.5 text-primary-foreground" />
                </button>
              </div>
            </div>

            {/* Lesson list in module */}
            <div className="bg-card rounded-xl border border-border p-5 animate-fade-in-up" style={{ animationDelay: "350ms" }}>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                {lesson.module_title}
              </p>
              <div className="space-y-1">
                {siblings.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => navigate(`/lesson/${s.id}`)}
                    className={`w-full text-left p-2.5 rounded-lg text-sm transition-colors ${
                      s.id === lesson.id
                        ? "bg-primary/10 text-primary font-semibold"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    {s.title}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <Footer />
      </main>
    </div>
  );
};

export default LessonPlayer;
