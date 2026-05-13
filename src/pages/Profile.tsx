import { useState } from "react";
import { useAuthStore, getLevelName, getXPForNextLevel } from "@/stores/authStore";
import { useTranslation, useLanguageStore, LANGUAGE_NAMES, type Language } from "@/lib/translations";
import { BADGES } from "@/constants/badges";
import { useGlobalStore } from "@/stores/globalStore";
import {
  User, Settings, Globe, LogOut, Award, ChevronRight,
  Zap, Flame, Mail, BookOpen, Target
} from "lucide-react";

export default function Profile() {
  const { t } = useTranslation();
  const { profile, signOut } = useAuthStore();
  const { totalPredictions } = useGlobalStore();
  const { lang, setLang } = useLanguageStore();
  const [pendingLang, setPendingLang] = useState<Language | null>(null);
  const [showLangPicker, setShowLangPicker] = useState(false);

  const handleLanguageChange = (newLang: Language) => {
    setPendingLang(newLang);
  };

  const confirmLanguage = () => {
    if (pendingLang) {
      setLang(pendingLang);
      setPendingLang(null);
      setShowLangPicker(false);
    }
  };

  const nextLevelXP = getXPForNextLevel(profile?.level || 1);

  return (
    <div className="max-w-lg mx-auto space-y-6">
      {/* Profile Card */}
      <div className="pro-card p-6 text-center space-y-4">
        <div className="w-20 h-20 mx-auto rounded-full gradient-primary flex items-center justify-center text-white text-2xl font-bold shadow-xl glow-primary">
          {profile?.avatar_initials || "ST"}
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-foreground">{profile?.name}</h2>
          <p className="text-sm text-muted-foreground flex items-center justify-center gap-1.5">
            <Mail className="w-3.5 h-3.5" /> {profile?.email}
          </p>
        </div>

        <div className="flex items-center justify-center gap-6 text-sm">
          <div className="text-center">
            <p className="font-bold text-foreground flex items-center gap-1">
              <Zap className="w-4 h-4 text-yellow-400" /> {profile?.xp}
            </p>
            <p className="text-xs text-muted-foreground">{t("xp")}</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-foreground">Lvl {profile?.level}</p>
            <p className="text-xs text-muted-foreground capitalize">{getLevelName(profile?.level || 1)}</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-foreground flex items-center gap-1">
              <Flame className="w-4 h-4 text-orange-400" /> {profile?.streak}
            </p>
            <p className="text-xs text-muted-foreground">{t("streak")}</p>
          </div>
        </div>

        {/* XP Progress */}
        <div className="space-y-1">
          <div className="h-2.5 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full gradient-primary rounded-full transition-all duration-1000"
              style={{ width: `${Math.min(100, ((profile?.xp || 0) / nextLevelXP) * 100)}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground">{profile?.xp} / {nextLevelXP} XP to next level</p>
        </div>
      </div>

      {/* Info */}
      <div className="pro-card divide-y divide-white/5">
        <div className="flex items-center justify-between p-4">
          <span className="text-sm text-muted-foreground flex items-center gap-2">
            <BookOpen className="w-4 h-4" /> {t("branch")}
          </span>
          <span className="text-sm font-medium text-foreground">{profile?.branch}</span>
        </div>
        <div className="flex items-center justify-between p-4">
          <span className="text-sm text-muted-foreground flex items-center gap-2">
            <Target className="w-4 h-4" /> {t("target")}
          </span>
          <span className="text-sm font-medium text-foreground">
            {profile?.target_cgpa}{profile?.student_type === "school" ? "%" : " CGPA"}
          </span>
        </div>
        <div className="flex items-center justify-between p-4">
          <span className="text-sm text-muted-foreground flex items-center gap-2">
            <User className="w-4 h-4" /> Track
          </span>
          <span className="text-sm font-medium text-foreground capitalize">{profile?.student_type}</span>
        </div>
        <div className="flex items-center justify-between p-4">
          <span className="text-sm text-muted-foreground flex items-center gap-2">
            <Settings className="w-4 h-4" /> {t("year")}
          </span>
          <span className="text-sm font-medium text-foreground">
            {profile?.student_type === "school" ? `Class ${profile.year}` : `Year ${profile?.year}`}
          </span>
        </div>
      </div>

      {/* Subjects */}
      {profile?.subjects && profile.subjects.length > 0 && (
        <div className="pro-card p-4">
          <p className="text-sm font-medium text-foreground mb-3">{t("subjects")}</p>
          <div className="flex flex-wrap gap-2">
            {profile.subjects.map((subj) => (
              <span key={subj} className="px-3 py-1 rounded-full text-xs bg-purple-500/10 border border-purple-500/20 text-teal-400">
                {subj}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Language Picker */}
      <div className="pro-card p-4">
        <button
          onClick={() => setShowLangPicker(!showLangPicker)}
          className="w-full flex items-center justify-between"
        >
          <span className="text-sm font-medium text-foreground flex items-center gap-2">
            <Globe className="w-4 h-4 text-teal-400" /> {t("language")}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">{LANGUAGE_NAMES[lang]}</span>
            <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${showLangPicker ? "rotate-90" : ""}`} />
          </div>
        </button>

        {showLangPicker && (
          <div className="mt-4 space-y-3 animate-fade-in">
            <div className="grid grid-cols-2 gap-2">
              {(Object.entries(LANGUAGE_NAMES) as [Language, string][]).map(([code, name]) => (
                <button
                  key={code}
                  onClick={() => handleLanguageChange(code)}
                  className={`px-3 py-2.5 rounded-xl text-sm transition-all ${
                    (pendingLang || lang) === code
                      ? "gradient-primary text-white"
                      : "bg-white/5 border border-white/10 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>

            {pendingLang && pendingLang !== lang && (
              <button
                onClick={confirmLanguage}
                className="w-full py-2.5 rounded-xl gradient-primary text-white text-sm font-semibold hover:opacity-90"
              >
                {t("confirm")} → {LANGUAGE_NAMES[pendingLang]}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Badges */}
      <div className="pro-card p-4">
        <p className="text-sm font-medium text-foreground flex items-center gap-2 mb-3">
          <Award className="w-4 h-4 text-amber-400" /> {t("badges")}
        </p>
        <div className="flex flex-wrap gap-2">
          {BADGES.slice(0, 8).map((badge) => (
            <div key={badge.id} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
              <span>{badge.icon}</span>
              <span className="text-xs text-muted-foreground">{badge.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sign Out */}
      <button
        onClick={signOut}
        className="w-full py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 font-semibold text-sm hover:bg-red-500/20 transition-all flex items-center justify-center gap-2"
      >
        <LogOut className="w-4 h-4" /> {t("sign_out")}
      </button>
    </div>
  );
}
