import { useTranslation } from "@/lib/translations";
import { useAuthStore } from "@/stores/authStore";
import { Trophy, Flame, Zap } from "lucide-react";
import { getLevelName } from "@/stores/authStore";

interface LeaderboardEntry {
  id: string;
  name: string;
  avatar_initials: string;
  xp: number;
  level: number;
  streak: number;
}

const DEMO_LEADERBOARD: LeaderboardEntry[] = [
  { id: "1", name: "Kavya Sharma", avatar_initials: "KS", xp: 4200, level: 5, streak: 28 },
  { id: "2", name: "Rohan Patel", avatar_initials: "RP", xp: 3800, level: 4, streak: 21 },
  { id: "3", name: "Ananya Reddy", avatar_initials: "AR", xp: 3200, level: 4, streak: 14 },
  { id: "4", name: "Aditya Verma", avatar_initials: "AV", xp: 2800, level: 3, streak: 10 },
  { id: "5", name: "Ishaan Joshi", avatar_initials: "IJ", xp: 2100, level: 3, streak: 7 },
  { id: "6", name: "Priya Nair", avatar_initials: "PN", xp: 1500, level: 2, streak: 5 },
  { id: "7", name: "Siddharth Kumar", avatar_initials: "SK", xp: 1200, level: 2, streak: 3 },
  { id: "8", name: "Meera Iyer", avatar_initials: "MI", xp: 900, level: 2, streak: 2 },
  { id: "9", name: "Dev Chauhan", avatar_initials: "DC", xp: 600, level: 1, streak: 1 },
  { id: "10", name: "Tanya Singh", avatar_initials: "TS", xp: 350, level: 1, streak: 0 },
];

const PODIUM_GRADIENTS = [
  "from-amber-400 to-yellow-500",     // 1st - gold
  "from-gray-300 to-gray-400",        // 2nd - silver
  "from-amber-600 to-orange-600",     // 3rd - bronze
];

export default function Leaderboard() {
  const { t } = useTranslation();
  const { profile } = useAuthStore();

  // Insert current user into leaderboard
  const entries: LeaderboardEntry[] = [...DEMO_LEADERBOARD];
  if (profile) {
    const existing = entries.findIndex((e) => e.id === profile.id);
    if (existing === -1) {
      entries.push({
        id: profile.id,
        name: profile.name,
        avatar_initials: profile.avatar_initials,
        xp: profile.xp,
        level: profile.level,
        streak: profile.streak,
      });
    }
  }
  entries.sort((a, b) => b.xp - a.xp);

  const top3 = entries.slice(0, 3);
  const rest = entries.slice(3);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-extrabold text-foreground flex items-center gap-2">
        <Trophy className="w-6 h-6 text-amber-400" />
        {t("leaderboard")}
      </h1>

      {/* Top 3 Podium */}
      <div className="grid grid-cols-3 gap-3 items-end">
        {[1, 0, 2].map((idx) => {
          const entry = top3[idx];
          if (!entry) return <div key={idx} />;
          const rank = idx + 1;
          const isMe = entry.id === profile?.id;
          const size = rank === 1 ? "h-32" : rank === 2 ? "h-24" : "h-20";

          return (
            <div key={entry.id} className="flex flex-col items-center">
              <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${PODIUM_GRADIENTS[idx]} flex items-center justify-center text-white font-bold text-lg shadow-lg mb-2 ${rank === 1 ? "ring-2 ring-amber-400/50 animate-pulse-glow" : ""}`}>
                {entry.avatar_initials}
              </div>
              <p className={`text-sm font-semibold text-center truncate max-w-full ${isMe ? "gradient-text" : "text-foreground"}`}>
                {entry.name.split(" ")[0]}
              </p>
              <p className="text-xs text-muted-foreground">{entry.xp} XP</p>
              <div className={`w-full ${size} rounded-t-xl bg-gradient-to-t ${PODIUM_GRADIENTS[idx]} opacity-20 mt-2 flex items-start justify-center pt-2`}>
                <span className="text-2xl font-extrabold text-foreground">{rank === 1 ? "🥇" : rank === 2 ? "🥈" : "🥉"}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Rest of leaderboard */}
      <div className="space-y-2">
        {rest.map((entry, i) => {
          const isMe = entry.id === profile?.id;
          return (
            <div
              key={entry.id}
              className={`pro-card p-4 flex items-center gap-4 ${isMe ? "border-purple-500/30 glow-primary" : ""}`}
            >
              <span className="w-8 text-center text-sm font-bold text-muted-foreground">
                #{i + 4}
              </span>
              <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-bold">
                {entry.avatar_initials}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold ${isMe ? "gradient-text" : "text-foreground"}`}>
                  {entry.name} {isMe && "(You)"}
                </p>
                <p className="text-xs text-muted-foreground capitalize">{getLevelName(entry.level)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-foreground flex items-center gap-1">
                  <Zap className="w-3 h-3 text-yellow-400" /> {entry.xp}
                </p>
                {entry.streak > 0 && (
                  <p className="text-xs text-orange-400 flex items-center gap-0.5 justify-end">
                    <Flame className="w-3 h-3" /> {entry.streak}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
