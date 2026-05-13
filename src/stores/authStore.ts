import { create } from "zustand";
import { supabase, isDemoMode } from "@/lib/supabase";
import type { User, Session } from "@supabase/supabase-js";
import { safeNum, safeStr } from "@/lib/utils";

export interface Profile {
  id: string;
  name: string;
  email: string;
  branch: string;
  year: number;
  target_cgpa: number;
  xp: number;
  level: number;
  streak: number;
  last_checkin: string | null;
  avatar_initials: string;
  is_mentor: boolean;
  subjects: string[];
  timetable_url: string | null;
  class_start_time: string | null;
  student_type: "school" | "college";
}

const XP_THRESHOLDS = [0, 500, 1000, 2000, 3500];
const LEVEL_NAMES = ["just started", "grinding", "consistent", "pro", "academic weapon"];

export function getLevelName(level: number): string {
  return LEVEL_NAMES[Math.min(level - 1, LEVEL_NAMES.length - 1)] || "just started";
}

export function getXPForNextLevel(level: number): number {
  return XP_THRESHOLDS[Math.min(level, XP_THRESHOLDS.length - 1)] || 5000;
}

const DEMO_PROFILE: Profile = {
  id: "demo-user",
  name: "Demo Student",
  email: "demo@gradex.app",
  branch: "Computer Science",
  year: 2,
  target_cgpa: 8.5,
  xp: 250,
  level: 1,
  streak: 3,
  last_checkin: null,
  avatar_initials: "DS",
  is_mentor: false,
  subjects: ["DSA", "Mathematics", "OOPS"],
  timetable_url: null,
  class_start_time: "09:00",
  student_type: "college",
};

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  initialized: boolean;

  initialize: () => Promise<void>;
  setProfile: (profile: Profile) => void;
  addXP: (amount: number) => Promise<{ leveledUp: boolean; newLevel: number }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  profile: null,
  loading: true,
  initialized: false,

  initialize: async () => {
    if (isDemoMode()) {
      set({
        user: { id: "demo-user", email: "demo@gradex.app" } as User,
        profile: DEMO_PROFILE,
        loading: false,
        initialized: true,
      });
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (session?.user) {
        const { data: profileData } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();

        const profile = profileData ? mapProfile(profileData) : null;
        set({ user: session.user, session, profile, loading: false, initialized: true });
      } else {
        set({ user: null, session: null, profile: null, loading: false, initialized: true });
      }

      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          const { data: profileData } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", session.user.id)
            .single();

          const profile = profileData ? mapProfile(profileData) : null;
          set({ user: session.user, session, profile });
        } else {
          set({ user: null, session: null, profile: null });
        }
      });

      // Store cleanup for potential future use
      (window as unknown as Record<string, unknown>).__gradex_auth_unsub = () => subscription.unsubscribe();
    } catch (err) {
      console.error("Auth init error:", err);
      set({ loading: false, initialized: true });
    }
  },

  setProfile: (profile) => set({ profile }),

  addXP: async (amount) => {
    const { profile } = get();
    if (!profile) return { leveledUp: false, newLevel: 1 };

    const newXP = profile.xp + amount;
    let newLevel = profile.level;

    // Check for level up
    while (newLevel < XP_THRESHOLDS.length && newXP >= XP_THRESHOLDS[newLevel]) {
      newLevel++;
    }

    const leveledUp = newLevel > profile.level;
    const updatedProfile = { ...profile, xp: newXP, level: newLevel };

    set({ profile: updatedProfile });

    if (!isDemoMode()) {
      await supabase
        .from("profiles")
        .update({ xp: newXP, level: newLevel })
        .eq("id", profile.id);
    }

    return { leveledUp, newLevel };
  },

  signOut: async () => {
    if (!isDemoMode()) {
      await supabase.auth.signOut();
    }
    set({ user: null, session: null, profile: null });
  },

  updateProfile: async (updates) => {
    const { profile } = get();
    if (!profile) return;

    const updatedProfile = { ...profile, ...updates };
    set({ profile: updatedProfile });

    if (!isDemoMode()) {
      await supabase.from("profiles").update(updates).eq("id", profile.id);
    }
  },
}));

function mapProfile(data: Record<string, unknown>): Profile {
  return {
    id: safeStr(data.id),
    name: safeStr(data.name, "Student"),
    email: safeStr(data.email),
    branch: safeStr(data.branch),
    year: safeNum(data.year, 1),
    target_cgpa: safeNum(data.target_cgpa, 8),
    xp: safeNum(data.xp),
    level: safeNum(data.level, 1),
    streak: safeNum(data.streak),
    last_checkin: data.last_checkin as string | null,
    avatar_initials: safeStr(data.avatar_initials, "ST"),
    is_mentor: Boolean(data.is_mentor),
    subjects: Array.isArray(data.subjects) ? data.subjects as string[] : [],
    timetable_url: data.timetable_url as string | null,
    class_start_time: data.class_start_time as string | null,
    student_type: (data.student_type as "school" | "college") || "college",
  };
}
