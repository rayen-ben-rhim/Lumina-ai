import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { Compass, ArrowLeft, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { FadeUp, MotionButton } from "@/components/motion";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background bg-glow relative overflow-hidden px-6">
      <div className="absolute inset-0 grain pointer-events-none" />
      <div className="absolute -top-24 left-1/4 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute -bottom-24 right-1/4 w-72 h-72 bg-violet-400/10 rounded-full blur-3xl" />

      <FadeUp className="relative z-10 text-center max-w-md">
        <motion.div
          animate={reduce ? undefined : { y: [0, -8, 0] }}
          transition={reduce ? undefined : { duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center mx-auto mb-8 shadow-glow"
        >
          <Compass className="w-9 h-9 text-white" />
        </motion.div>

        <p className="text-sm font-semibold uppercase tracking-widest text-primary mb-3 flex items-center justify-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          Lost in the library
        </p>
        <h1 className="font-display text-6xl font-semibold text-foreground tracking-tight mb-3">404</h1>
        <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
          This page wandered off somewhere. Let's get you back to learning.
        </p>
        <MotionButton
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 h-11 px-6 rounded-xl bg-gradient-to-r from-primary to-primary-glow text-white text-sm font-semibold shadow-glow"
        >
          <ArrowLeft className="w-4 h-4" />
          Return Home
        </MotionButton>
      </FadeUp>
    </div>
  );
};

export default NotFound;
