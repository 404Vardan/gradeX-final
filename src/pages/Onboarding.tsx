import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { SceneBackground } from "@/components/SceneBackground";
import { TrendingUp, Brain, Trophy, ChevronRight, Zap } from "lucide-react";

const slides = [
  {
    icon: Zap,
    title: "Welcome to GradeX",
    subtitle: "Your academic edge, powered by AI",
    description: "Predict grades before exams, get personalized roadmaps, and track every metric that matters.",
    accent: "text-teal-400",
    ring: "ring-teal-500/20",
  },
  {
    icon: TrendingUp,
    title: "Precision Predictions",
    subtitle: "Know your score before the exam hits",
    description: "Our dual-model engine analyzes attendance, internals, study habits, and more — tailored for your track.",
    accent: "text-cyan-400",
    ring: "ring-cyan-500/20",
  },
  {
    icon: Brain,
    title: "AI That Gets You",
    subtitle: "Not generic advice. Your actual numbers.",
    description: "GradeX AI reads your data, speaks your language, and gives you a roadmap that's actually doable.",
    accent: "text-sky-400",
    ring: "ring-sky-500/20",
  },
  {
    icon: Trophy,
    title: "Gamify the Grind",
    subtitle: "XP, streaks, badges, leaderboards",
    description: "Turn studying into a game. Earn XP for every prediction, quiz, and check-in. Compete with peers.",
    accent: "text-amber-400",
    ring: "ring-amber-500/20",
  },
];

export default function Onboarding() {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();

  const handleNext = () => {
    if (current === slides.length - 1) {
      localStorage.setItem("gradex_onboarding_done", "true");
      navigate("/auth");
    } else {
      setCurrent((c) => c + 1);
    }
  };

  const handleSkip = () => {
    localStorage.setItem("gradex_onboarding_done", "true");
    navigate("/auth");
  };

  const slide = slides[current];
  const Icon = slide.icon;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <SceneBackground intensity="high" />

      <div className="relative z-10 max-w-md w-full text-center space-y-10 animate-fadeIn" key={current}>
        {/* Icon */}
        <div className={`w-20 h-20 mx-auto rounded-2xl bg-card border border-border ${slide.ring} ring-4 flex items-center justify-center shadow-xl animate-float`}>
          <Icon className={`w-10 h-10 ${slide.accent}`} />
        </div>

        {/* Text */}
        <div className="space-y-4">
          <h1 className="text-4xl font-extrabold text-foreground tracking-tight">{slide.title}</h1>
          <p className={`text-base font-semibold ${slide.accent}`}>{slide.subtitle}</p>
          <p className="text-muted-foreground text-sm leading-relaxed max-w-sm mx-auto">{slide.description}</p>
        </div>

        {/* Dots */}
        <div className="flex items-center justify-center gap-2.5">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                i === current ? "w-10 gradient-primary" : "w-2 bg-white/15 hover:bg-white/25"
              }`}
            />
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 max-w-xs mx-auto">
          <button onClick={handleNext} className="btn-primary w-full flex items-center justify-center gap-2">
            {current === slides.length - 1 ? "Get Started" : "Continue"}
            <ChevronRight className="w-4 h-4" />
          </button>
          {current < slides.length - 1 && (
            <button onClick={handleSkip} className="text-muted-foreground text-xs hover:text-foreground/70 transition-colors">
              Skip intro →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
