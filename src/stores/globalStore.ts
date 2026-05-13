import { create } from "zustand";
import { supabase, isDemoMode } from "@/lib/supabase";
import { useAuthStore } from "@/stores/authStore";
import { safeNum, safeStr, safeArr } from "@/lib/utils";
import type { PredictionResult } from "@/lib/predict";

export interface StoredPrediction {
  id: string;
  created_at: string;
  attendance: number;
  internal_marks: number;
  study_hours: number;
  assignment_rate: number;
  prev_sem_marks: number | null;
  // School fields
  unit_test_marks?: number;
  homework_completion?: number;
  class_participation?: number;
  // Computed
  target_score: number;
  predicted_score: number;
  gap: number;
  feasibility: number;
  risk_level: string;
  biggest_weakness: string;
  ai_vibe_check: string;
  roadmap_json: Record<string, unknown> | null;
}

export interface QuizAttempt {
  id: string;
  created_at: string;
  subject: string;
  score: number;
  total: number;
  difficulty: string;
  weak_topics: string[];
  xp_earned: number;
}

export interface CheckIn {
  id: string;
  date: string;
  subjects: string[];
  attended_count: number;
  total_count: number;
  streak_day: number;
  xp_earned: number;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  type: "badge" | "streak" | "prediction" | "level" | "info";
  read: boolean;
  created_at: string;
}

interface GlobalState {
  latestPrediction: StoredPrediction | null;
  predictionHistory: StoredPrediction[];
  quizHistory: QuizAttempt[];
  checkInHistory: CheckIn[];
  notifications: Notification[];
  bestScore: number;
  totalPredictions: number;

  loadAllData: () => Promise<void>;
  addPrediction: (pred: StoredPrediction) => void;
  addQuizAttempt: (quiz: QuizAttempt) => void;
  addCheckIn: (checkIn: CheckIn) => void;
  addNotification: (notif: Omit<Notification, "id" | "created_at" | "read">) => void;
  markAllNotificationsRead: () => void;
}

export const useGlobalStore = create<GlobalState>((set, get) => ({
  latestPrediction: null,
  predictionHistory: [],
  quizHistory: [],
  checkInHistory: [],
  notifications: [],
  bestScore: 0,
  totalPredictions: 0,

  loadAllData: async () => {
    const user = useAuthStore.getState().user;
    if (!user || isDemoMode()) {
      // Load some demo data
      set({
        latestPrediction: null,
        predictionHistory: [],
        quizHistory: [],
        checkInHistory: [],
        notifications: [],
        bestScore: 0,
        totalPredictions: 0,
      });
      return;
    }

    try {
      const [predsRes, quizRes, checkInRes] = await Promise.all([
        supabase
          .from("predictions")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("quiz_attempts")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("checkins")
          .select("*")
          .eq("user_id", user.id)
          .order("date", { ascending: false })
          .limit(90),
      ]);

      const predictions = (predsRes.data || []).map(mapPrediction);
      const quizzes = (quizRes.data || []).map(mapQuiz);
      const checkIns = (checkInRes.data || []).map(mapCheckIn);

      const bestScore = predictions.reduce(
        (max, p) => Math.max(max, p.predicted_score),
        0
      );

      set({
        latestPrediction: predictions[0] || null,
        predictionHistory: predictions,
        quizHistory: quizzes,
        checkInHistory: checkIns,
        bestScore,
        totalPredictions: predictions.length,
      });
    } catch (err) {
      console.error("Failed to load data:", err);
    }
  },

  addPrediction: (pred) => {
    const { predictionHistory, notifications } = get();
    const updated = [pred, ...predictionHistory].slice(0, 100);
    const bestScore = updated.reduce((max, p) => Math.max(max, p.predicted_score), 0);

    const newNotifs: Omit<Notification, "id" | "created_at" | "read">[] = [];

    // Badge: first prediction
    if (updated.length === 1) {
      newNotifs.push({ title: "🔮 Crystal Ball Unlocked!", body: "You made your first prediction!", type: "badge" });
    } else if (updated.length === 5) {
      newNotifs.push({ title: "📊 Data Nerd Unlocked!", body: "You've made 5 predictions!", type: "badge" });
    } else if (updated.length === 10) {
      newNotifs.push({ title: "🤖 Prediction Machine!", body: "10 predictions and counting!", type: "badge" });
    }

    // Gap improvement
    if (predictionHistory.length > 0) {
      const prevGap = Math.abs(predictionHistory[0].gap);
      const currGap = Math.abs(pred.gap);
      if (currGap < prevGap) {
        newNotifs.push({ title: "💪 Gap Shrinking!", body: `Gap went from ${prevGap.toFixed(1)} to ${currGap.toFixed(1)}`, type: "prediction" });
      }
    }

    // Low risk badge
    if (pred.risk_level === "LOW") {
      newNotifs.push({ title: "🟢 Safe Zone!", body: "You're in the LOW risk zone!", type: "badge" });
    }

    set({
      latestPrediction: pred,
      predictionHistory: updated,
      bestScore,
      totalPredictions: updated.length,
    });

    const addNotification = get().addNotification;
    newNotifs.forEach((n) => addNotification(n));
  },

  addQuizAttempt: (quiz) => {
    const { quizHistory } = get();
    const updated = [quiz, ...quizHistory].slice(0, 100);
    set({ quizHistory: updated });

    // Badge checks
    if (updated.length === 1) {
      get().addNotification({ title: "✏️ Quiz Starter!", body: "Completed your first quiz!", type: "badge" });
    }
    if (quiz.score === quiz.total) {
      get().addNotification({ title: "💯 Perfect Score!", body: `${quiz.score}/${quiz.total} in ${quiz.subject}!`, type: "badge" });
    }
  },

  addCheckIn: (checkIn) => {
    const { checkInHistory } = get();
    const updated = [checkIn, ...checkInHistory].slice(0, 90);
    set({ checkInHistory: updated });

    // Streak milestones
    const streakNotifs: Record<number, string> = {
      3: "🔥 3-Day Streak! You're on fire!",
      7: "⚔️ Week Warrior! 7 days straight!",
      14: "🛡️ Fortnight Fighter! 14 days!",
      30: "👑 Monthly Monster! 30 days!",
    };

    const msg = streakNotifs[checkIn.streak_day];
    if (msg) {
      get().addNotification({ title: msg, body: `${checkIn.streak_day}-day check-in streak!`, type: "streak" });
    }
  },

  addNotification: (notif) => {
    const { notifications } = get();
    const newNotif: Notification = {
      ...notif,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      read: false,
    };
    set({ notifications: [newNotif, ...notifications].slice(0, 50) });
  },

  markAllNotificationsRead: () => {
    const { notifications } = get();
    set({
      notifications: notifications.map((n) => ({ ...n, read: true })),
    });
  },
}));

function mapPrediction(data: Record<string, unknown>): StoredPrediction {
  return {
    id: safeStr(data.id),
    created_at: safeStr(data.created_at),
    attendance: safeNum(data.attendance),
    internal_marks: safeNum(data.internal_marks),
    study_hours: safeNum(data.study_hours),
    assignment_rate: safeNum(data.assignment_rate),
    prev_sem_marks: data.prev_sem_marks != null ? safeNum(data.prev_sem_marks) : null,
    unit_test_marks: data.unit_test_marks != null ? safeNum(data.unit_test_marks) : undefined,
    homework_completion: data.homework_completion != null ? safeNum(data.homework_completion) : undefined,
    class_participation: data.class_participation != null ? safeNum(data.class_participation) : undefined,
    target_score: safeNum(data.target_score),
    predicted_score: safeNum(data.predicted_score),
    gap: safeNum(data.gap),
    feasibility: safeNum(data.feasibility),
    risk_level: safeStr(data.risk_level, "MEDIUM"),
    biggest_weakness: safeStr(data.biggest_weakness),
    ai_vibe_check: safeStr(data.ai_vibe_check),
    roadmap_json: data.roadmap_json as Record<string, unknown> | null,
  };
}

function mapQuiz(data: Record<string, unknown>): QuizAttempt {
  return {
    id: safeStr(data.id),
    created_at: safeStr(data.created_at),
    subject: safeStr(data.subject),
    score: safeNum(data.score),
    total: safeNum(data.total),
    difficulty: safeStr(data.difficulty, "medium"),
    weak_topics: safeArr<string>(data.weak_topics),
    xp_earned: safeNum(data.xp_earned),
  };
}

function mapCheckIn(data: Record<string, unknown>): CheckIn {
  return {
    id: safeStr(data.id),
    date: safeStr(data.date),
    subjects: safeArr<string>(data.subjects),
    attended_count: safeNum(data.attended_count),
    total_count: safeNum(data.total_count),
    streak_day: safeNum(data.streak_day),
    xp_earned: safeNum(data.xp_earned),
  };
}
