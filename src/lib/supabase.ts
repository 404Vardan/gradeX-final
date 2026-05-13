import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://ayhcyhejfkvcodevrgnv.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF5aGN5aGVqZmt2Y29kZXZyZ252Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM5ODc4OTksImV4cCI6MjA4OTU2Mzg5OX0.fLXpcB-Dazvqqy12m86LIO8PBdo7Jml42W70TRQ5LIY";
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Demo mode — set from Auth page when user clicks "Try Demo Mode"
// This is a function (not a constant) so it reads the live localStorage value each time.
export function isDemoMode(): boolean {
  return typeof window !== "undefined" && localStorage.getItem("gradex_demo_mode") === "true";
}
