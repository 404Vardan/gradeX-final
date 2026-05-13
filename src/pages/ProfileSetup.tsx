import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";
import { supabase, isDemoMode } from "@/lib/supabase";
import { getInitials } from "@/lib/utils";
import { SceneBackground } from "@/components/SceneBackground";
import { GraduationCap, School, ChevronRight } from "lucide-react";

const COLLEGE_BRANCHES = [
  "Computer Science", "AI & ML", "Electronics", "Mechanical",
  "Civil", "Business", "Design", "Liberal Arts",
];

const SCHOOL_BRANCHES = [
  "Science (PCM)", "Science (PCB)", "Commerce", "Arts/Humanities",
];

const COLLEGE_SUBJECTS: Record<string, string[]> = {
  "Computer Science": ["DSA", "Mathematics", "OOPS", "DBMS", "OS", "CN"],
  "AI & ML": ["DSA", "Mathematics", "ML", "Deep Learning", "Statistics"],
  "Electronics": ["Circuit Theory", "Signals", "Embedded", "VLSI", "Mathematics"],
  "Mechanical": ["Thermodynamics", "Mechanics", "Manufacturing", "Mathematics"],
  "Civil": ["Structures", "Surveying", "Geotechnical", "Mathematics"],
  "Business": ["Marketing", "Finance", "Accounting", "Economics"],
  "Design": ["UX Design", "Typography", "Color Theory", "Motion Graphics"],
  "Liberal Arts": ["Sociology", "Psychology", "Political Science", "History"],
};

const SCHOOL_SUBJECTS: Record<string, string[]> = {
  "Science (PCM)": ["Physics", "Chemistry", "Mathematics", "English", "Computer Science"],
  "Science (PCB)": ["Physics", "Chemistry", "Biology", "English", "PE"],
  "Commerce": ["Accountancy", "Business Studies", "Economics", "English", "Mathematics"],
  "Arts/Humanities": ["History", "Political Science", "Geography", "English", "Psychology"],
};

export default function ProfileSetup() {
  const [step, setStep] = useState(1);
  const [studentType, setStudentType] = useState<"school" | "college" | null>(null);
  const [branch, setBranch] = useState("");
  const [year, setYear] = useState(1);
  const [targetCgpa, setTargetCgpa] = useState(8);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user, setProfile, profile } = useAuthStore();

  const branches = studentType === "school" ? SCHOOL_BRANCHES : COLLEGE_BRANCHES;
  const subjectOptions = studentType === "school"
    ? SCHOOL_SUBJECTS[branch] || []
    : COLLEGE_SUBJECTS[branch] || [];

  const handleComplete = async () => {
    if (!studentType || !branch) return;
    // In demo mode, user may be a mock object; allow it
    const userId = user?.id || profile?.id || "demo-user";
    const userName = user?.user_metadata?.name || user?.email?.split("@")[0] || profile?.name || "Student";
    setLoading(true);

    const profileData = {
      id: userId,
      name: userName,
      email: user?.email || profile?.email || "demo@gradex.app",
      branch,
      year,
      target_cgpa: targetCgpa,
      xp: profile?.xp || 0,
      level: profile?.level || 1,
      streak: profile?.streak || 0,
      last_checkin: null,
      avatar_initials: getInitials(userName),
      is_mentor: false,
      subjects: selectedSubjects,
      timetable_url: null,
      class_start_time: "09:00",
      student_type: studentType,
    };

    if (!isDemoMode() && user) {
      await supabase.from("profiles").upsert(profileData);
    }

    setProfile(profileData);
    setLoading(false);
    navigate("/");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      <SceneBackground />

      <div className="relative z-10 w-full max-w-md">
        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                s <= step ? "gradient-primary" : "bg-white/10"
              }`}
            />
          ))}
        </div>

        {/* Step 1: Track Selection */}
        {step === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-extrabold text-foreground">I am a...</h2>
              <p className="text-muted-foreground text-sm">This determines your entire experience</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => { setStudentType("school"); setBranch(""); setSelectedSubjects([]); }}
                className={`p-6 rounded-2xl border-2 transition-all duration-200 text-center space-y-3 ${
                  studentType === "school"
                    ? "border-teal-500 bg-teal-500/10 glow-primary"
                    : "border-white/10 bg-white/[0.03] hover:border-white/20"
                }`}
              >
                <School className="w-10 h-10 mx-auto text-purple-400" />
                <div>
                  <p className="font-bold text-foreground">School</p>
                  <p className="text-xs text-muted-foreground">Class 11/12</p>
                </div>
              </button>

              <button
                onClick={() => { setStudentType("college"); setBranch(""); setSelectedSubjects([]); }}
                className={`p-6 rounded-2xl border-2 transition-all duration-200 text-center space-y-3 ${
                  studentType === "college"
                    ? "border-teal-500 bg-teal-500/10 glow-primary"
                    : "border-white/10 bg-white/[0.03] hover:border-white/20"
                }`}
              >
                <GraduationCap className="w-10 h-10 mx-auto text-blue-400" />
                <div>
                  <p className="font-bold text-foreground">College</p>
                  <p className="text-xs text-muted-foreground">B.Tech / UG</p>
                </div>
              </button>
            </div>

            <button
              onClick={() => studentType && setStep(2)}
              disabled={!studentType}
              className="w-full py-3 rounded-xl gradient-primary text-white font-semibold text-sm disabled:opacity-40 flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
            >
              Continue <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step 2: Branch & Year */}
        {step === 2 && (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-extrabold text-foreground">Your details</h2>
              <p className="text-muted-foreground text-sm">Tell us about your stream</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  {studentType === "school" ? "Stream" : "Branch"}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {branches.map((b) => (
                    <button
                      key={b}
                      onClick={() => { setBranch(b); setSelectedSubjects([]); }}
                      className={`px-3 py-2.5 rounded-xl text-sm transition-all ${
                        branch === b
                          ? "gradient-primary text-white"
                          : "bg-white/5 border border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/10"
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  {studentType === "school" ? "Class" : "Year"}
                </label>
                <div className="flex gap-2">
                  {(studentType === "school" ? [11, 12] : [1, 2, 3, 4]).map((y) => (
                    <button
                      key={y}
                      onClick={() => setYear(y)}
                      className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        year === y
                          ? "gradient-primary text-white"
                          : "bg-white/5 border border-white/10 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {studentType === "school" ? `Class ${y}` : `Year ${y}`}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Target {studentType === "school" ? "Percentage" : "CGPA"}
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min={studentType === "school" ? 40 : 5}
                    max={studentType === "school" ? 100 : 10}
                    step={studentType === "school" ? 5 : 0.5}
                    value={targetCgpa}
                    onChange={(e) => setTargetCgpa(Number(e.target.value))}
                    className="flex-1 accent-teal-500"
                  />
                  <span className="text-lg font-bold gradient-text w-12 text-right">
                    {targetCgpa}{studentType === "school" ? "%" : ""}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-sm font-medium hover:bg-white/10 transition-colors">
                Back
              </button>
              <button
                onClick={() => branch && setStep(3)}
                disabled={!branch}
                className="flex-1 py-3 rounded-xl gradient-primary text-white font-semibold text-sm disabled:opacity-40 flex items-center justify-center gap-2 hover:opacity-90"
              >
                Continue <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Subjects */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-extrabold text-foreground">Your subjects</h2>
              <p className="text-muted-foreground text-sm">Select the ones you're studying</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {subjectOptions.map((subj) => (
                <button
                  key={subj}
                  onClick={() =>
                    setSelectedSubjects((prev) =>
                      prev.includes(subj) ? prev.filter((s) => s !== subj) : [...prev, subj]
                    )
                  }
                  className={`px-4 py-2 rounded-full text-sm transition-all ${
                    selectedSubjects.includes(subj)
                      ? "gradient-primary text-white"
                      : "bg-white/5 border border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/10"
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-sm font-medium hover:bg-white/10 transition-colors">
                Back
              </button>
              <button
                onClick={handleComplete}
                disabled={loading || selectedSubjects.length === 0}
                className="flex-1 py-3 rounded-xl gradient-primary text-white font-semibold text-sm disabled:opacity-40 flex items-center justify-center gap-2 hover:opacity-90"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>Let's Go! 🚀</>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
