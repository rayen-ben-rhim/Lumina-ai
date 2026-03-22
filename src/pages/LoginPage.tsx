import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Eye, EyeOff, Check, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const avatars = [
  "https://lh3.googleusercontent.com/aida-public/AB6AXuA9hxL_w-kdlc7IwxPOKeKXard2gL8-F_N8qBgeO5CQP7Mcl2fcfJN_OiOU6XK_TLiz2kTIySOuzvEVa9Vz7vREsyIJCURNzzjqp5g4zq2qVaM_OIKfwDofABFQIXmSxNe7Em8bc20GIl04hTjBByijRR0TZyWd8gL2YfSUTiKve3k_mUj1yoxB0eCx3IP_a_Z87llUu23lIn3W2EGY7sObF4S4ZEvSAwnMUWEO71dZQRlXhc-m-GW5Z_dxLf3wQxtjzsHiWKaxmQ",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDCZvNvUf7l-BH1z4l-w4pxQXD4rgY7osVeSWnowGE3PaCu9EleZxZGlc2oJXEUrLhM_8HQcKzy8RmUVAMOJ49eKgBhEt21OP8eSCRLkan_KYRiHylK3WbQIWJGEaUUMbRmrDuvqBmEPOw-K_3Zxp5ZJ2Z-LEZerV1wXdApq3gQwCqz3Ld0X7aHJOVFQEykwwleuboHZQOopRJfVUR1E3l-bULmzvLu4bUY1rlFQCuL-Gt1K-KsQA0vopma4sq5YJZ7CmZy9C4Ipg",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuCRs8cP4nF79NN6aUUjaZLNrl2kit_WJ0Rl4KyeBTPDvXd0oaysGqwHTDsoe6x55pFP8pnM_ftKrQY17WgXzCwtS-AqDX470DIkoDHUkuZ_B1Hut9aBPpiyqYlK9u5GWvE0xe1YXAQP4aa1Eh2OkjjqcIvYu3PV7AoYdNmIQB-hbllxAcMbTbnahyERTC8eEAqDYjFpOpJ7qlxlsKgbDTIZjOlEON2RWGJm9quM-KCmg9rWGixmluM-AOXT3f2Ki0jQuUgO2JxjaQ",
];

const LoginPage = () => {
  const navigate = useNavigate();
  const { signIn, signUp, signInWithProvider, session } = useAuth();

  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");

  if (session) {
    navigate("/", { replace: true });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    if (isSignUp) {
      if (!fullName.trim()) {
        setError("Please enter your full name.");
        setLoading(false);
        return;
      }
      const { error } = await signUp(email, password, fullName);
      setLoading(false);
      if (error) {
        setError(error);
      } else {
        setSuccess("Account created! Check your email to confirm, then sign in.");
        setIsSignUp(false);
      }
    } else {
      const { error } = await signIn(email, password);
      setLoading(false);
      if (error) {
        setError(error);
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans">
      <main className="flex-grow flex items-center justify-center relative overflow-hidden px-6 py-12">
        <div
          className="absolute inset-0 opacity-40 pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(circle at 2px 2px, hsl(var(--accent)) 1px, transparent 0)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-accent/60 rounded-full blur-3xl" />

        <div className="w-full max-w-[1200px] grid lg:grid-cols-12 gap-12 items-center relative z-10">
          {/* Left — Branding */}
          <div className="hidden lg:flex lg:col-span-6 flex-col space-y-8 animate-fade-in-up">
            <div className="flex items-center space-x-3">
              <BookOpen className="w-9 h-9 text-primary" />
              <span className="text-2xl font-extrabold tracking-tight text-foreground">Lumina Learning</span>
            </div>

            <h1 className="text-6xl font-extrabold text-foreground leading-[1.1] tracking-tight">
              Your Personal <br />
              <span className="text-primary italic">AI-Curated</span> <br />
              Classroom.
            </h1>

            <p className="text-xl text-muted-foreground max-w-md leading-relaxed">
              Access premium educational experiences designed to evolve with your progress.
            </p>

            <div className="flex items-center space-x-4 pt-4">
              <div className="flex -space-x-3">
                {avatars.map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt=""
                    className="w-12 h-12 rounded-full border-4 border-background shadow-sm object-cover"
                  />
                ))}
              </div>
              <span className="text-sm font-medium text-muted-foreground tracking-wide uppercase">
                Joined by 20k+ learners
              </span>
            </div>
          </div>

          {/* Right — Auth Card */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end animate-fade-in-up" style={{ animationDelay: "120ms" }}>
            <div className="w-full max-w-md bg-card p-10 md:p-12 rounded-2xl shadow-[0_20px_40px_rgba(25,28,30,0.06)] border border-white/20 relative overflow-hidden">
              {/* Mobile logo */}
              <div className="lg:hidden flex items-center space-x-2 mb-8">
                <BookOpen className="w-6 h-6 text-primary" />
                <span className="text-xl font-bold text-foreground">Lumina Learning</span>
              </div>

              <div className="mb-10">
                <h2 className="text-3xl font-extrabold text-foreground tracking-tight mb-2">
                  {isSignUp ? "Get started" : "Welcome back"}
                </h2>
                <p className="text-muted-foreground text-sm">
                  {isSignUp
                    ? "Create your account to start learning."
                    : "Please enter your details to sign in."}
                </p>
              </div>

              {/* Error / Success messages */}
              {error && (
                <div className="mb-6 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium">
                  {error}
                </div>
              )}
              {success && (
                <div className="mb-6 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-sm font-medium">
                  {success}
                </div>
              )}

              <form className="space-y-6" onSubmit={handleSubmit}>
                {isSignUp && (
                  <div className="relative group">
                    <label
                      htmlFor="name"
                      className="absolute -top-2.5 left-4 bg-card px-1.5 text-xs font-semibold text-primary z-10"
                    >
                      Full Name
                    </label>
                    <input
                      id="name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Alex Rivers"
                      className="w-full px-5 py-4 bg-transparent border-2 border-border rounded-lg focus:border-primary/40 focus:ring-4 focus:ring-primary/5 outline-none transition-all placeholder:text-muted-foreground/50 font-medium text-foreground"
                    />
                  </div>
                )}

                {/* Email */}
                <div className="relative group">
                  <label
                    htmlFor="email"
                    className="absolute -top-2.5 left-4 bg-card px-1.5 text-xs font-semibold text-primary z-10"
                  >
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    required
                    className="w-full px-5 py-4 bg-transparent border-2 border-border rounded-lg focus:border-primary/40 focus:ring-4 focus:ring-primary/5 outline-none transition-all placeholder:text-muted-foreground/50 font-medium text-foreground"
                  />
                </div>

                {/* Password */}
                <div className="relative group">
                  <label
                    htmlFor="password"
                    className="absolute -top-2.5 left-4 bg-card px-1.5 text-xs font-semibold text-primary z-10"
                  >
                    Password
                  </label>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••"
                    required
                    minLength={6}
                    className="w-full px-5 py-4 bg-transparent border-2 border-border rounded-lg focus:border-primary/40 focus:ring-4 focus:ring-primary/5 outline-none transition-all placeholder:text-muted-foreground/50 font-medium text-foreground pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>

                {/* Remember / Forgot */}
                {!isSignUp && (
                  <div className="flex items-center justify-between py-1">
                    <label className="flex items-center cursor-pointer group/check">
                      <button
                        type="button"
                        onClick={() => setRememberMe(!rememberMe)}
                        className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                          rememberMe
                            ? "bg-primary border-primary"
                            : "border-muted-foreground/40 hover:border-primary/60"
                        }`}
                      >
                        {rememberMe && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                      </button>
                      <span className="ml-3 text-sm font-medium text-muted-foreground group-hover/check:text-foreground transition-colors">
                        Remember me
                      </span>
                    </label>
                    <a href="#" className="text-sm font-semibold text-primary hover:opacity-80 transition-opacity">
                      Forgot password?
                    </a>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-gradient-to-br from-primary to-[#4f46e5] text-white font-bold rounded-lg shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isSignUp ? "Create Account" : "Sign In"}
                </button>
              </form>

              {/* Divider */}
              <div className="relative my-10">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-[10px] uppercase tracking-[0.15em] font-bold text-muted-foreground">
                  <span className="bg-card px-4">Or continue with</span>
                </div>
              </div>

              {/* Social */}
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => signInWithProvider("google")}
                  className="flex items-center justify-center py-3 px-4 border-2 border-border rounded-lg hover:bg-muted/50 transition-all font-semibold text-muted-foreground text-sm"
                >
                  <img
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuAwec1XCgXQ0gbg6OcrsxFfA6ivFxdYbJLWvzPozkPiirV2-zkGt7ntvJ0ZE6G-ybSPwmjV83g0d-Q_EsOe9cz7l_J-JYLu_LuF7UBCeRosbXcqfEV_iVcyrjOXZE3KtV2oExuSGXXiTJb6s41AWn9j-j0-OF6nTTbAxhPz-R-Wk6EVSAePK3b0qojKQLWAOK4Lz608giPEqCzCbxzYIfZWCKzx8jA5AuSMY4fB24NKt-ngn2HfluExCnZjijnzB2pUtvbQa_RATA"
                    alt="Google"
                    className="w-5 h-5 mr-3"
                  />
                  Google
                </button>
                <button
                  type="button"
                  onClick={() => signInWithProvider("github")}
                  className="flex items-center justify-center py-3 px-4 border-2 border-border rounded-lg hover:bg-muted/50 transition-all font-semibold text-muted-foreground text-sm"
                >
                  <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                  </svg>
                  GitHub
                </button>
              </div>

              {/* Toggle */}
              <p className="mt-10 text-center text-muted-foreground text-sm">
                {isSignUp ? "Already have an account?" : "Don't have an account?"}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setError(null);
                    setSuccess(null);
                  }}
                  className="text-primary font-bold hover:underline underline-offset-4 ml-1"
                >
                  {isSignUp ? "Sign in" : "Get started"}
                </button>
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-6 mt-auto bg-card border-t border-border flex flex-col md:flex-row justify-between items-center px-12 gap-4">
        <span className="text-xs uppercase tracking-widest text-muted-foreground">
          © 2024 Lumina Learning. Powered by AI.
        </span>
        <div className="flex items-center gap-8">
          <a href="#" className="text-xs uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">
            Privacy Policy
          </a>
          <a href="#" className="text-xs uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">
            Terms of Service
          </a>
          <a href="#" className="text-xs uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">
            API Status
          </a>
        </div>
      </footer>
    </div>
  );
};

export default LoginPage;
