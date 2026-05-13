import { useAuthStore, getLevelName, getXPForNextLevel } from "@/stores/authStore";
import { useGlobalStore } from "@/stores/globalStore";
import { useTranslation } from "@/lib/translations";
import { CountUp } from "@/components/CountUp";
import { GlowCard, AnimatedBar } from "@/components/InteractiveCards";
import { getGreeting } from "@/lib/utils";
import {
  TrendingUp, Flame, Target, AlertTriangle,
  Zap, ArrowRight, BookOpen, Brain, CheckCircle2
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const { t } = useTranslation();
  const { profile } = useAuthStore();
  const { latestPrediction, totalPredictions } = useGlobalStore();
  const navigate = useNavigate();

  const greeting = getGreeting();
  const nextLevelXP = getXPForNextLevel(profile?.level || 1);
  const xpProgress = profile ? (profile.xp / nextLevelXP) * 100 : 0;

  const riskColors: Record<string, string> = {
    HIGH: "text-red-400 bg-red-500/10 border-red-500/20",
    MEDIUM: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    LOW: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Greeting */}
      <div className="space-y-1 animate-fadeIn">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-extrabold text-foreground">
            {greeting}, <span className="color-flow-text">{profile?.name?.split(" ")[0]}</span> 👋
          </h1>
          {(profile?.streak || 0) > 0 && (
            <span className="flex items-center gap-1 text-sm text-orange-400 animate-float">
              <Flame className="w-4 h-4" />
              {profile?.streak}
            </span>
          )}
        </div>
        <p className="text-muted-foreground text-sm">
          {profile?.student_type === "school" ? "📚 Board exam prep mode" : "🎓 Semester mode"} • {profile?.branch}
        </p>
      </div>

      {/* XP & Level Card */}
      <GlowCard className="p-5 space-y-3" glowColor="rgba(20, 184, 166, 0.12)">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl color-flow flex items-center justify-center text-white font-bold text-lg shadow-lg">
              {profile?.level}
            </div>
            <div>
              <p className="font-bold text-foreground capitalize">{getLevelName(profile?.level || 1)}</p>
              <p className="text-xs text-muted-foreground">
                <Zap className="w-3 h-3 inline text-yellow-400" /> {profile?.xp} / {nextLevelXP} XP
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-extrabold gradient-text">{totalPredictions}</p>
            <p className="text-xs text-muted-foreground">predictions</p>
          </div>
        </div>
        <AnimatedBar value={xpProgress} color="from-teal-500 via-cyan-400 to-sky-400" />
      </GlowCard>

      {/* Latest Prediction */}
      {latestPrediction ? (
        <GlowCard className="p-5 space-y-4" glowColor="rgba(20, 184, 166, 0.1)">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-foreground flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-teal-400" />
              Latest Prediction
            </h2>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${riskColors[latestPrediction.risk_level] || riskColors.MEDIUM}`}>
              {latestPrediction.risk_level} Risk
            </span>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 rounded-xl bg-secondary/40 hover-tilt">
              <p className="text-xs text-muted-foreground mb-1">{t("predicted")}</p>
              <p className="text-2xl font-extrabold text-foreground">
                <CountUp end={latestPrediction.predicted_score} decimals={1} />
              </p>
            </div>
            <div className="text-center p-3 rounded-xl bg-secondary/40 hover-tilt">
              <p className="text-xs text-muted-foreground mb-1">{t("target")}</p>
              <p className="text-2xl font-extrabold color-flow-text">
                {latestPrediction.target_score}
              </p>
            </div>
            <div className="text-center p-3 rounded-xl bg-secondary/40 hover-tilt">
              <p className="text-xs text-muted-foreground mb-1">{t("gap")}</p>
              <p className={`text-2xl font-extrabold ${latestPrediction.gap > 0 ? "text-amber-400" : "text-emerald-400"}`}>
                {latestPrediction.gap > 0 ? "-" : "+"}{Math.abs(latestPrediction.gap).toFixed(1)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border/40">
            <div className="flex items-center gap-2 text-sm">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span className="text-muted-foreground">Weakness:</span>
              <span className="font-medium text-foreground">{latestPrediction.biggest_weakness}</span>
            </div>
            <span className="text-xs text-muted-foreground">
              {latestPrediction.feasibility}% feasible
            </span>
          </div>
        </GlowCard>
      ) : (
        <GlowCard className="p-8 text-center space-y-3">
          <Target className="w-12 h-12 mx-auto text-teal-400 animate-float" />
          <h3 className="font-bold text-foreground">No predictions yet</h3>
          <p className="text-sm text-muted-foreground">
            Run your first prediction to see where you stand!
          </p>
          <button
            onClick={() => navigate("/predict")}
            className="px-6 py-2.5 rounded-xl color-flow text-white text-sm font-semibold hover:opacity-90 inline-flex items-center gap-2 click-bounce"
          >
            Predict Now <ArrowRight className="w-4 h-4" />
          </button>
        </GlowCard>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        {[
          { icon: TrendingUp, label: t("predict"), desc: "Run a new prediction", path: "/predict", color: "text-teal-400", glow: "rgba(20,184,166,0.12)" },
          { icon: Brain, label: t("quiz"), desc: "Test your knowledge", path: "/quiz", color: "text-cyan-400", glow: "rgba(6,182,212,0.12)" },
          { icon: BookOpen, label: t("resources"), desc: "Study materials", path: "/resources", color: "text-amber-400", glow: "rgba(245,158,11,0.12)" },
          { icon: CheckCircle2, label: t("progress"), desc: "View your growth", path: "/progress", color: "text-sky-400", glow: "rgba(14,165,233,0.12)" },
        ].map((item) => (
          <GlowCard
            key={item.path}
            className="p-5 cursor-pointer click-bounce hover-spin"
            glowColor={item.glow}
          >
            <div onClick={() => navigate(item.path)}>
              <item.icon className={`w-8 h-8 ${item.color} mb-3`} />
              <p className="font-semibold text-foreground text-sm">{item.label}</p>
              <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
            </div>
          </GlowCard>
        ))}
      </div>
    </div>
  );
}
