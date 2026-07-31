import { useState } from "react";
import { Link2, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { MotionButton } from "@/components/motion";
import heroBg from "@/assets/hero-bg.jpg";

function isValidPlaylistUrl(url: string): boolean {
  try {
    const u = new URL(url);
    const isYouTube =
      u.hostname.includes("youtube.com") || u.hostname.includes("youtu.be");
    const hasList = !!u.searchParams.get("list");
    return isYouTube && hasList;
  } catch {
    return false;
  }
}

function timeGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

const HeroBanner = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [url, setUrl] = useState("");
  const [focused, setFocused] = useState(false);

  const firstName =
    user?.user_metadata?.full_name?.split(" ")[0] ||
    user?.email?.split("@")[0] ||
    "there";

  const handleConvert = () => {
    const trimmed = url.trim();
    if (!trimmed) return;
    if (!isValidPlaylistUrl(trimmed)) {
      toast.error("Please paste a valid YouTube playlist URL (must contain a ?list= parameter).");
      return;
    }
    navigate("/processing", { state: { sourceUrl: trimmed } });
  };

  return (
    <section
      className="relative rounded-3xl overflow-hidden bg-cover bg-center p-8 md:p-12 shadow-premium-lg"
      style={{ backgroundImage: `url(${heroBg})` }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-[#1a1630]/88 via-[#2a2160]/72 to-primary/55" />
      <div className="absolute inset-0 bg-glow opacity-60" />
      <div className="absolute inset-0 grain" />

      <div className="relative z-10 max-w-xl">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="text-sm font-medium text-white/70 mb-2"
        >
          {timeGreeting()}, {firstName}
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, type: "spring", stiffness: 200, damping: 24 }}
          className="font-display text-3xl md:text-[2.6rem] font-semibold leading-[1.12] text-white text-balance tracking-tight"
        >
          Transform YouTube Playlists into{" "}
          <span className="italic text-violet-200">Structured Courses.</span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.22 }}
          className="mt-3 text-sm text-white/70 leading-relaxed max-w-md"
        >
          Paste any YouTube URL and our AI will generate modules, quizzes, and transcripts automatically.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        >
          <div className="flex-1 relative">
            <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="https://www.youtube.com/playlist?list=..."
              className={`w-full h-12 pl-11 pr-4 rounded-2xl bg-white/10 backdrop-blur-md border text-sm text-white placeholder:text-white/40 focus:outline-none transition-all ${
                focused
                  ? "border-white/40 ring-4 ring-white/15 shadow-[0_0_32px_rgba(255,255,255,0.12)]"
                  : "border-white/15"
              }`}
              onKeyDown={(e) => e.key === "Enter" && handleConvert()}
            />
          </div>
          <MotionButton
            onClick={handleConvert}
            className="group h-12 px-7 rounded-2xl bg-white text-foreground text-sm font-semibold shadow-glow hover:bg-white/95 whitespace-nowrap flex items-center justify-center gap-2"
          >
            Convert Now
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </MotionButton>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroBanner;
