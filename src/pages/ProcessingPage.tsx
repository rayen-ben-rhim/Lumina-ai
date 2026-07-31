import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Bell, Check, Sparkles, Video, Loader2, AlertCircle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import UserAvatar from "@/components/UserAvatar";
import { FadeUp, MotionButton, StaggerContainer, StaggerItem, useReducedMotion } from "@/components/motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { startPlaylistProcessing } from "@/lib/process-playlist";

interface Step {
  label: string;
  status: "done" | "active" | "waiting";
  sublabel: string;
}

interface PreviewVideo {
  title: string;
}

const STEP_LABELS = [
  "Extracting playlist metadata...",
  "Analyzing video content...",
  "Generating modules and lessons...",
  "Synthesizing summaries and quizzes...",
];

function buildSteps(currentStep: number, status: string): Step[] {
  return STEP_LABELS.map((label, i) => {
    const stepNum = i + 1;
    if (status === "completed" || status === "failed") {
      return {
        label,
        status: status === "completed" ? "done" : stepNum < currentStep ? "done" : "waiting",
        sublabel: status === "completed" ? "Completed" : stepNum < currentStep ? "Completed" : "Cancelled",
      };
    }
    if (stepNum < currentStep) {
      return { label, status: "done", sublabel: "Completed" };
    }
    if (stepNum === currentStep) {
      return { label, status: "active", sublabel: `Step ${stepNum} of 4` };
    }
    return { label, status: "waiting", sublabel: "Waiting" };
  });
}

const AGENT_MESSAGES: Record<string, string> = {
  extracting: "\"I'm pulling metadata from the playlist and identifying video structure...\"",
  analyzing: "\"Analyzing each video's content to build the optimal learning path...\"",
  generating: "\"Building your syllabus with structured modules and lessons...\"",
  synthesizing: "\"Almost done! Generating quizzes and polishing your course...\"",
  completed: "\"Your course is ready! Redirecting you now...\"",
  failed: "\"Something went wrong. Please try again with a different playlist.\"",
};

function CelebrationBurst() {
  const reduce = useReducedMotion();
  if (reduce) return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        const dist = 80 + (i % 3) * 24;
        return (
          <motion.span
            key={i}
            className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full"
            style={{
              background:
                i % 3 === 0
                  ? "hsl(var(--primary))"
                  : i % 3 === 1
                  ? "hsl(var(--primary-glow))"
                  : "#fbbf24",
            }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              x: Math.cos(angle) * dist,
              y: Math.sin(angle) * dist,
              opacity: 0,
              scale: 0.3,
            }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
          />
        );
      })}
    </div>
  );
}

const ProcessingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const sourceUrl = (location.state as any)?.sourceUrl as string | undefined;

  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(1);
  const [status, setStatus] = useState("extracting");
  const [previewVideos, setPreviewVideos] = useState<PreviewVideo[]>([]);
  const [totalVideos, setTotalVideos] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [courseSlug, setCourseSlug] = useState<string | null>(null);

  const jobIdRef = useRef<string | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (!user || !sourceUrl || startedRef.current) return;
    startedRef.current = true;

    async function start() {
      const { importJobId, error: startErr } = await startPlaylistProcessing(
        user!.id,
        sourceUrl!
      );

      if (startErr || !importJobId) {
        setError(startErr ?? "Failed to start processing");
        setStatus("failed");
        return;
      }

      jobIdRef.current = importJobId;

      const channel = supabase
        .channel(`import-job-${importJobId}`)
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "import_jobs",
            filter: `id=eq.${importJobId}`,
          },
          (payload) => {
            const row = payload.new as any;
            setProgress(row.progress ?? 0);
            setCurrentStep(row.current_step ?? 1);
            setStatus(row.status ?? "extracting");

            if (row.preview_data?.videos) {
              setPreviewVideos(row.preview_data.videos);
              setTotalVideos(row.preview_data.total ?? 0);
            }

            if (row.status === "failed") {
              setError(row.error_message ?? "Processing failed");
            }

            if (row.status === "completed" && row.course_id) {
              supabase
                .from("courses")
                .select("slug")
                .eq("id", row.course_id)
                .single()
                .then(({ data }) => {
                  const slug = (data as { slug: string } | null)?.slug;
                  if (slug) {
                    setCourseSlug(slug);
                  }
                });
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }

    start();
  }, [user, sourceUrl]);

  useEffect(() => {
    if (courseSlug && status === "completed") {
      const timeout = setTimeout(() => navigate(`/courses/${courseSlug}`), 2200);
      return () => clearTimeout(timeout);
    }
  }, [courseSlug, status, navigate]);

  useEffect(() => {
    if (!sourceUrl) {
      navigate("/", { replace: true });
    }
  }, [sourceUrl, navigate]);

  const steps = buildSteps(currentStep, status);
  const statusLabel =
    status === "extracting" ? "Extracting" :
    status === "analyzing" ? "Analyzing" :
    status === "generating" ? "Generating" :
    status === "synthesizing" ? "Finalizing" :
    status === "completed" ? "Done" : "Error";

  const circumference = 2 * Math.PI * 140;
  const dashOffset = circumference - (progress / 100) * circumference;
  const agentMessage = AGENT_MESSAGES[status] ?? AGENT_MESSAGES.extracting;
  const isComplete = status === "completed";

  return (
    <div className="bg-background min-h-screen flex flex-col bg-glow relative overflow-hidden">
      <div className="absolute inset-0 grain pointer-events-none" />

      <header className="flex items-center justify-between px-6 sticky top-0 z-40 w-full h-16 border-b border-border/40 bg-card/70 backdrop-blur-2xl">
        <span className="font-display text-xl font-semibold tracking-tight text-foreground">Lumina Learning</span>
        <div className="flex items-center gap-4">
          <button aria-label="Notifications" className="p-2 rounded-full hover:bg-muted transition-colors text-muted-foreground">
            <Bell className="w-5 h-5" />
          </button>
          <UserAvatar />
        </div>
      </header>

      <main className="flex-grow flex flex-col items-center justify-center px-4 py-12 max-w-7xl mx-auto w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full">
          <div className="lg:col-span-7 flex flex-col items-center text-center space-y-8">
            <FadeUp className="relative group">
              <div className="relative w-64 h-64 md:w-80 md:h-80 flex items-center justify-center">
                <div className={`absolute inset-0 blur-3xl rounded-full scale-75 ${isComplete ? "bg-success/25" : "bg-primary/15 animate-pulse"}`} />
                {isComplete && <CelebrationBurst />}
                <svg className="w-full h-full" viewBox="0 0 320 320">
                  <circle
                    cx="160" cy="160" r="140"
                    fill="transparent"
                    stroke="hsl(var(--border))"
                    strokeWidth="8"
                  />
                  <motion.circle
                    cx="160" cy="160" r="140"
                    fill="transparent"
                    stroke={status === "failed" ? "hsl(var(--destructive))" : isComplete ? "hsl(var(--success))" : "hsl(var(--primary))"}
                    strokeWidth="8"
                    strokeDasharray={circumference}
                    animate={{ strokeDashoffset: dashOffset }}
                    transition={{ type: "spring", stiffness: 60, damping: 20 }}
                    strokeLinecap="round"
                    style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%" }}
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <AnimatePresence mode="wait">
                    {status === "failed" ? (
                      <motion.div key="fail" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                        <AlertCircle className="w-12 h-12 text-destructive mb-2" />
                      </motion.div>
                    ) : isComplete ? (
                      <motion.div
                        key="done"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 400, damping: 14 }}
                        className="w-16 h-16 rounded-full bg-success flex items-center justify-center shadow-lg mb-2"
                      >
                        <Check className="w-8 h-8 text-white" strokeWidth={3} />
                      </motion.div>
                    ) : (
                      <motion.span
                        key="pct"
                        className="font-display text-5xl font-semibold text-primary"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        {progress}%
                      </motion.span>
                    )}
                  </AnimatePresence>
                  <span className="text-sm uppercase tracking-widest text-muted-foreground mt-2 font-medium">
                    {statusLabel}
                  </span>
                </div>
              </div>
            </FadeUp>

            <FadeUp delay={0.1} className="space-y-4 max-w-lg">
              <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-foreground">
                {status === "failed"
                  ? "Something went wrong"
                  : isComplete
                  ? "Your course is ready!"
                  : "Curating your path..."}
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                {status === "failed"
                  ? error ?? "An error occurred during processing."
                  : isComplete
                  ? "Redirecting you to your beautiful new course..."
                  : "Turning hours of video into a structured learning path."}
              </p>
              {status === "failed" && (
                <MotionButton
                  onClick={() => navigate("/")}
                  className="mt-4 h-11 px-6 rounded-xl bg-primary text-primary-foreground text-sm font-semibold shadow-glow"
                >
                  Back to Dashboard
                </MotionButton>
              )}
            </FadeUp>

            <StaggerContainer className="w-full max-w-md space-y-5 text-left mt-4" delay={0.15}>
              {steps.map((step, i) => (
                <StaggerItem key={i}>
                  <div className={`flex items-start gap-4 ${step.status === "waiting" ? "opacity-40" : ""}`}>
                    {step.status === "done" ? (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 500, damping: 18 }}
                        className="mt-1 w-6 h-6 rounded-full bg-primary flex items-center justify-center text-white shrink-0"
                      >
                        <Check className="w-3.5 h-3.5" strokeWidth={3} />
                      </motion.div>
                    ) : step.status === "active" ? (
                      <div className="mt-1 w-6 h-6 shrink-0">
                        <Loader2 className="w-6 h-6 text-primary animate-spin" />
                      </div>
                    ) : (
                      <div className="mt-1 w-6 h-6 rounded-full bg-border shrink-0 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-muted-foreground/40" />
                      </div>
                    )}
                    <div className="flex flex-col">
                      <span
                        className={`font-semibold ${
                          step.status === "active" ? "text-primary" : "text-foreground"
                        }`}
                      >
                        {step.label}
                      </span>
                      <span
                        className={`text-xs ${
                          step.status === "done" ? "text-primary" : "text-muted-foreground"
                        }`}
                      >
                        {step.sublabel}
                      </span>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>

          <FadeUp delay={0.15} className="lg:col-span-5 relative">
            <div className="bg-card/80 backdrop-blur-xl rounded-3xl p-8 shadow-premium-lg border border-border/50 min-h-[500px] flex flex-col">
              <div className="flex items-center justify-between mb-8">
                <h3 className="font-display font-semibold text-xl text-foreground tracking-tight">Data Stream</h3>
                <div className="px-3 py-1 bg-primary/10 rounded-full">
                  <span className="text-xs font-bold text-primary tracking-wide">
                    {totalVideos > 0 ? `${totalVideos} VIDEOS` : "LIVE HINTS"}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {previewVideos.length > 0
                  ? previewVideos.map((video, i) => {
                      const opacity = Math.max(0.3, 1 - i * 0.15);
                      return (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: 12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.08, type: "spring", stiffness: 300, damping: 24 }}
                          className="p-4 bg-card rounded-xl shadow-premium border border-border/40"
                          style={{ borderLeft: `4px solid hsl(var(--primary) / ${opacity})` }}
                        >
                          <div className="flex items-center gap-3">
                            <Video
                              className="w-4 h-4 shrink-0"
                              style={{ opacity, color: "hsl(var(--primary))" }}
                            />
                            <span className="text-sm font-medium text-foreground truncate">
                              {video.title}
                            </span>
                          </div>
                        </motion.div>
                      );
                    })
                  : [0.8, 0.5, 0.3].map((opacity, i) => (
                      <div
                        key={i}
                        className="p-4 bg-muted/40 rounded-xl border border-dashed border-border/40 flex items-center gap-3 overflow-hidden relative"
                      >
                        <div className="w-4 h-4 rounded bg-border" />
                        <div
                          className="h-4 rounded bg-gradient-to-r from-border via-muted-foreground/20 to-border bg-[length:200%_100%] animate-shimmer"
                          style={{ width: `${60 + i * 10}%`, opacity }}
                        />
                      </div>
                    ))}

                {previewVideos.length > 0 && previewVideos.length < 5 && (
                  <>
                    <div className="p-4 bg-muted/30 rounded-xl border border-dashed border-border/40 flex items-center gap-3">
                      <div className="w-4 h-4 rounded bg-border" />
                      <div className="h-4 w-3/4 rounded bg-gradient-to-r from-border via-muted-foreground/15 to-border bg-[length:200%_100%] animate-shimmer" />
                    </div>
                    <div className="p-4 bg-muted/20 rounded-xl border border-dashed border-border/20 flex items-center gap-3">
                      <div className="w-4 h-4 rounded bg-border" />
                      <div className="h-4 w-1/2 rounded bg-gradient-to-r from-border via-muted-foreground/10 to-border bg-[length:200%_100%] animate-shimmer" />
                    </div>
                  </>
                )}
              </div>

              <div className="mt-auto pt-8">
                <div className="bg-card/60 backdrop-blur-xl border border-border/60 p-6 rounded-2xl shadow-premium flex items-center gap-5">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-primary to-primary-glow flex items-center justify-center text-white shrink-0 shadow-glow">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-foreground">Lumina AI Agent</h4>
                    <p className="text-xs text-muted-foreground leading-tight mt-1">{agentMessage}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -z-10 -bottom-12 -right-12 w-64 h-64 bg-accent rounded-full blur-[100px] opacity-40" />
          </FadeUp>
        </div>
      </main>

      <footer className="flex flex-col md:flex-row justify-between items-center px-12 gap-4 w-full py-6 mt-auto border-t border-border/40 bg-card/80 relative z-10">
        <span className="text-xs uppercase tracking-widest text-muted-foreground">
          © 2024 Lumina Learning. Powered by AI.
        </span>
        <div className="flex gap-6">
          <a href="#" className="text-xs uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Privacy Policy</a>
          <a href="#" className="text-xs uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Terms of Service</a>
          <a href="#" className="text-xs uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">API Status</a>
        </div>
      </footer>
    </div>
  );
};

export default ProcessingPage;
