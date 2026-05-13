import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/authStore";
import { SceneBackground } from "@/components/SceneBackground";
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, Rocket } from "lucide-react";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { initialize, setProfile } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { name } },
        });
        if (error) throw error;
      }

      await initialize();
      navigate("/setup");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoMode = () => {
    const demoProfile = {
      id: "demo-user-001",
      name: "Demo Student",
      email: "demo@gradex.app",
      branch: "Computer Science",
      year: 2,
      target_cgpa: 8.5,
      xp: 320,
      level: 2,
      streak: 5,
      last_checkin: new Date().toISOString(),
      avatar_initials: "DS",
      is_mentor: false,
      subjects: ["DSA", "Mathematics", "OOPS", "DBMS"],
      timetable_url: null,
      class_start_time: "09:00",
      student_type: "college" as const,
    };
    setProfile(demoProfile);
    localStorage.setItem("gradex_demo_mode", "true");
    navigate("/");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative">
      <SceneBackground intensity="high" />

      <div className="relative z-10 w-full max-w-sm">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl gradient-primary shadow-xl glow-primary mb-5">
            <span className="text-white font-extrabold text-xl tracking-tight">Gx</span>
          </div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">
            Grade<span className="gradient-text">X</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-2">
            {isLogin ? "Welcome back. Let's keep learning." : "Start your academic journey."}
          </p>
        </div>

        <div className="pro-card p-7 space-y-5 animate-scaleIn">
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-pro w-full pl-10"
                  required={!isLogin}
                />
              </div>
            )}

            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-pro w-full pl-10"
                required
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-pro w-full pl-10 pr-10"
                required
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {error && (
              <div className="flex items-start gap-2 text-xs text-red-400 bg-red-500/5 border border-red-500/10 rounded-lg px-3 py-2.5">
                <span className="mt-0.5">⚠</span> {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {isLogin ? "Sign In" : "Create Account"}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center"><span className="bg-card px-3 text-xs text-muted-foreground">or</span></div>
          </div>

          <button
            onClick={handleDemoMode}
            className="w-full py-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 font-semibold text-sm hover:bg-amber-500/15 transition-all flex items-center justify-center gap-2"
          >
            <Rocket className="w-4 h-4" />
            Try Demo Mode
          </button>

          <p className="text-center text-sm text-muted-foreground">
            {isLogin ? "New here? " : "Already have an account? "}
            <button
              onClick={() => { setIsLogin(!isLogin); setError(""); }}
              className="text-teal-400 font-semibold hover:underline underline-offset-4"
            >
              {isLogin ? "Create account" : "Sign in"}
            </button>
          </p>
        </div>

        <p className="text-center text-xs text-muted-foreground/50 mt-8">
          📚 Built for Indian students who want more than just "passing marks"
        </p>
      </div>
    </div>
  );
}
