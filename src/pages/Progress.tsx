import { useGlobalStore } from "@/stores/globalStore";
import { useAuthStore } from "@/stores/authStore";
import { useTranslation } from "@/lib/translations";
import { BADGES } from "@/constants/badges";
import { BarChart3, TrendingDown, Award } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function Progress() {
  const { t } = useTranslation();
  const { predictionHistory, totalPredictions, bestScore } = useGlobalStore();
  const { profile } = useAuthStore();

  const chartData = [...predictionHistory]
    .reverse()
    .map((p, i) => ({
      idx: i + 1,
      predicted: p.predicted_score,
      target: p.target_score,
      gap: Math.abs(p.gap),
    }));

  // Weakness frequency
  const weaknessCounts: Record<string, number> = {};
  predictionHistory.forEach((p) => {
    const w = p.biggest_weakness;
    weaknessCounts[w] = (weaknessCounts[w] || 0) + 1;
  });
  const weaknessSorted = Object.entries(weaknessCounts).sort((a, b) => b[1] - a[1]);

  // Determine unlocked badges
  const unlockedBadges = new Set<string>();
  if (totalPredictions >= 1) unlockedBadges.add("first_prediction");
  if (totalPredictions >= 5) unlockedBadges.add("five_predictions");
  if (totalPredictions >= 10) unlockedBadges.add("ten_predictions");
  if ((profile?.streak || 0) >= 3) unlockedBadges.add("streak_3");
  if ((profile?.streak || 0) >= 7) unlockedBadges.add("streak_7");
  if ((profile?.streak || 0) >= 14) unlockedBadges.add("streak_14");
  if ((profile?.streak || 0) >= 30) unlockedBadges.add("streak_30");
  if (predictionHistory.some((p) => p.risk_level === "LOW")) unlockedBadges.add("low_risk");
  if (predictionHistory.some((p) => p.attendance >= 90)) unlockedBadges.add("high_attendance");
  if ((profile?.level || 1) >= 3) unlockedBadges.add("level_3");
  if ((profile?.level || 1) >= 5) unlockedBadges.add("level_5");

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-extrabold text-foreground flex items-center gap-2">
        <BarChart3 className="w-6 h-6 text-teal-400" />
        {t("progress")}
      </h1>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="pro-card p-4 text-center">
          <p className="text-2xl font-extrabold gradient-text">{totalPredictions}</p>
          <p className="text-xs text-muted-foreground">Total Predictions</p>
        </div>
        <div className="pro-card p-4 text-center">
          <p className="text-2xl font-extrabold text-emerald-400">{bestScore.toFixed(1)}</p>
          <p className="text-xs text-muted-foreground">Best Score</p>
        </div>
        <div className="pro-card p-4 text-center">
          <p className="text-2xl font-extrabold text-amber-400">{profile?.streak || 0}🔥</p>
          <p className="text-xs text-muted-foreground">Day Streak</p>
        </div>
      </div>

      {/* Prediction History Chart */}
      {chartData.length > 1 && (
        <div className="pro-card p-5">
          <h2 className="font-bold text-foreground mb-4 flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-blue-400" />
            Prediction History
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="idx" stroke="rgba(255,255,255,0.3)" fontSize={12} />
              <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(222 47% 9%)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
              />
              <Line type="monotone" dataKey="predicted" stroke="#14b8a6" strokeWidth={2} dot={{ fill: "#14b8a6", r: 4 }} />
              <Line type="monotone" dataKey="target" stroke="#0ea5e9" strokeWidth={2} strokeDasharray="5 5" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Gap Trend */}
      {chartData.length > 1 && (
        <div className="pro-card p-5">
          <h2 className="font-bold text-foreground mb-4">Gap Trend</h2>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="idx" stroke="rgba(255,255,255,0.3)" fontSize={12} />
              <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(222 47% 9%)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
              />
              <Line type="monotone" dataKey="gap" stroke="#f59e0b" strokeWidth={2} dot={{ fill: "#f59e0b", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Weakness Frequency */}
      {weaknessSorted.length > 0 && (
        <div className="pro-card p-5">
          <h2 className="font-bold text-foreground mb-4">Weakness Frequency</h2>
          <div className="space-y-3">
            {weaknessSorted.map(([name, count]) => (
              <div key={name} className="flex items-center gap-3">
                <span className="text-sm text-foreground w-32 truncate">{name}</span>
                <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-red-500 to-amber-500 rounded-full transition-all"
                    style={{ width: `${(count / predictionHistory.length) * 100}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-muted-foreground">{count}×</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Badges */}
      <div className="pro-card p-5">
        <h2 className="font-bold text-foreground mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-400" />
          {t("badges")}
        </h2>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
          {BADGES.map((badge) => {
            const unlocked = unlockedBadges.has(badge.id);
            return (
              <div
                key={badge.id}
                className={`p-3 rounded-xl text-center transition-all ${
                  unlocked
                    ? "pro-card glow-primary"
                    : "bg-white/[0.02] border border-white/5 opacity-40"
                }`}
              >
                <div className="text-2xl mb-1">{badge.icon}</div>
                <p className="text-[10px] font-medium text-foreground truncate">{badge.name}</p>
              </div>
            );
          })}
        </div>
      </div>

      {chartData.length === 0 && (
        <div className="pro-card p-8 text-center">
          <BarChart3 className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground text-sm">Run predictions to see your progress charts!</p>
        </div>
      )}
    </div>
  );
}
