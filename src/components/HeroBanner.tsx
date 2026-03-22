import { useState } from "react";
import { Link2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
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

const HeroBanner = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [url, setUrl] = useState("");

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
      className="relative rounded-2xl overflow-hidden bg-cover bg-center p-10 md:p-12"
      style={{ backgroundImage: `url(${heroBg})` }}
    >
      <div className="relative z-10 max-w-xl">
        <p className="text-sm font-medium text-white/70 mb-2">
          Welcome back, {firstName}
        </p>
        <h2 className="text-3xl md:text-[2.5rem] font-bold leading-[1.1] text-white text-balance">
          Transform YouTube Playlists into{" "}
          <span className="text-blue-300">Structured Courses.</span>
        </h2>
        <p className="mt-3 text-sm text-white/70 leading-relaxed max-w-md">
          Paste any YouTube URL and our AI will generate modules, quizzes, and transcripts automatically.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1 relative">
            <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.youtube.com/playlist?list=..."
              className="w-full h-12 pl-11 pr-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/20"
              onKeyDown={(e) => e.key === "Enter" && handleConvert()}
            />
          </div>
          <button
            onClick={handleConvert}
            className="h-12 px-7 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity active:scale-[0.97] whitespace-nowrap"
          >
            Convert Now
          </button>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
