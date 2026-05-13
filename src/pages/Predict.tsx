import { useState } from "react";
import { useAuthStore } from "@/stores/authStore";
import { useGlobalStore } from "@/stores/globalStore";
import { useTranslation } from "@/lib/translations";
import { predictCollege, predictSchool } from "@/lib/predict";
import { RoadmapTimeline } from "@/components/RoadmapTimeline";
import { CountUp } from "@/components/CountUp";
import { XPNotification } from "@/components/XPNotification";
import { supabase, isDemoMode } from "@/lib/supabase";
import { generateVibeCheck, generateStudyRoadmap } from "@/lib/gemini";
import {
  TrendingUp, Sparkles, ChevronDown, ChevronUp, History, AlertTriangle, Brain
} from "lucide-react";

export default function Predict() {
  const { t } = useTranslation();
  const { profile, addXP } = useAuthStore();
  const { addPrediction, predictionHistory } = useGlobalStore();
  const isSchool = profile?.student_type === "school";

  // College inputs
  const [attendance, setAttendance] = useState(75);
  const [internalMarks, setInternalMarks] = useState(70);
  const [prevSemMarks, setPrevSemMarks] = useState<number | null>(null);
  const [studyHours, setStudyHours] = useState(10);
  const [assignmentRate, setAssignmentRate] = useState(80);

  // School inputs
  const [unitTestMarks, setUnitTestMarks] = useState(65);
  const [homeworkCompletion, setHomeworkCompletion] = useState(70);
  const [classParticipation, setClassParticipation] = useState(60);

  const [result, setResult] = useState<ReturnType<typeof predictCollege> | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showXP, setShowXP] = useState(false);

  // AI-powered vibe check & roadmap
  const [vibeCheck, setVibeCheck] = useState("");
  const [aiRoadmapText, setAiRoadmapText] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [roadmap, setRoadmap] = useState<{ week: number; title: string; tasks: string[] }[]>([]);

  const targetScore = profile?.target_cgpa || (isSchool ? 80 : 8);

  const handlePredict = async () => {
    setLoading(true);

    let prediction: ReturnType<typeof predictCollege>;

    if (isSchool) {
      prediction = predictSchool({
        attendance, unitTestMarks, homeworkCompletion,
        studyHours, classParticipation, targetScore,
      });
    } else {
      prediction = predictCollege({
        attendance, internalMarks, prevSemMarks,
        studyHours, assignmentRate, targetScore,
      });
    }

    setResult(prediction);

    // Generate fallback roadmap immediately
    const weakness = prediction.biggestWeakness;
    setRoadmap([
      { week: 1, title: `Focus on ${weakness}`, tasks: [`Identify gaps in ${weakness.toLowerCase()}`, "Create a study schedule", "Do 2 practice sets"] },
      { week: 2, title: "Build Consistency", tasks: ["Maintain 90%+ attendance", `${isSchool ? "Solve 1 NCERT chapter daily" : "Revise lecture notes daily"}`, "Track progress"] },
      { week: 3, title: "Practice & Test", tasks: [`Take mock ${isSchool ? "tests" : "exams"} on weak topics`, "Review and correct mistakes", "Ask doubts in class"] },
      { week: 4, title: "Final Push", tasks: ["Full syllabus revision", "Solve previous year papers", "Stay calm & confident 💪"] },
    ]);

    // Call Gemini AI for vibe check + roadmap (non-blocking)
    setAiLoading(true);
    setVibeCheck("");
    setAiRoadmapText("");

    const aiInput = {
      attendance,
      internalMarks: isSchool ? unitTestMarks : internalMarks,
      studyHours,
      assignmentRate: isSchool ? homeworkCompletion : assignmentRate,
      predictedScore: prediction.predictedScore,
      targetScore,
      gap: prediction.gap,
      riskLevel: prediction.riskLevel,
      biggestWeakness: prediction.biggestWeakness,
      branch: profile?.branch || "General",
      studentType: profile?.student_type || "college",
    };

    // Fire both AI calls in parallel (non-blocking, results update UI when ready)
    Promise.allSettled([
      generateVibeCheck(aiInput),
      generateStudyRoadmap(aiInput),
    ]).then(([vibeResult, roadmapResult]) => {
      if (vibeResult.status === "fulfilled") {
        setVibeCheck(vibeResult.value);
      } else {
        setVibeCheck("⚠️ Couldn't generate vibe check. Try again later.");
        console.error("Vibe check error:", vibeResult.reason);
      }
      if (roadmapResult.status === "fulfilled") {
        setAiRoadmapText(roadmapResult.value);
      } else {
        console.error("Roadmap error:", roadmapResult.reason);
      }
      setAiLoading(false);
    });

    // Store prediction
    const storedPred = {
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      attendance,
      internal_marks: isSchool ? unitTestMarks : internalMarks,
      study_hours: studyHours,
      assignment_rate: isSchool ? homeworkCompletion : assignmentRate,
      prev_sem_marks: isSchool ? null : prevSemMarks,
      unit_test_marks: isSchool ? unitTestMarks : undefined,
      homework_completion: isSchool ? homeworkCompletion : undefined,
      class_participation: isSchool ? classParticipation : undefined,
      target_score: targetScore,
      predicted_score: prediction.predictedScore,
      gap: prediction.gap,
      feasibility: prediction.feasibility,
      risk_level: prediction.riskLevel,
      biggest_weakness: prediction.biggestWeakness,
      ai_vibe_check: "",
      roadmap_json: null,
    };

    addPrediction(storedPred);

    // Persist to Supabase (awaited so we don't lose data)
    if (!isDemoMode() && profile) {
      try {
        await supabase.from("predictions").insert({
          user_id: profile.id,
          ...storedPred,
          id: undefined,
        });
      } catch (err) {
        console.error("Failed to save prediction:", err);
      }
    }

    const { leveledUp } = await addXP(25);
    setShowXP(true);
    setLoading(false);
  };

  const riskColors: Record<string, string> = {
    HIGH: "from-red-500 to-rose-500",
    MEDIUM: "from-amber-500 to-orange-500",
    LOW: "from-emerald-500 to-green-500",
  };

  const SliderRow = ({ label, value, onChange, min = 0, max = 100, step = 1, suffix = "%" }: {
    label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; suffix?: string;
  }) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-foreground">{label}</label>
        <span className="text-sm font-bold gradient-text">{value}{suffix}</span>
      </div>
      <input
        type="range"
        min={min} max={max} step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-teal-500 h-2"
      />
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <XPNotification amount={25} show={showXP} onClose={() => setShowXP(false)} />

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-foreground flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-teal-400" />
          {t("predict_score")}
        </h1>
        <span className="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10 text-muted-foreground">
          {isSchool ? "📚 Board" : "🎓 Semester"}
        </span>
      </div>

      {/* Input Sliders */}
      <div className="pro-card p-6 space-y-5">
        <SliderRow label={t("attendance")} value={attendance} onChange={setAttendance} />

        {isSchool ? (
          <>
            <SliderRow label={t("unit_test")} value={unitTestMarks} onChange={setUnitTestMarks} />
            <SliderRow label={t("homework")} value={homeworkCompletion} onChange={setHomeworkCompletion} />
            <SliderRow label={t("study_hours")} value={studyHours} onChange={setStudyHours} min={0} max={14} suffix="h" />
            <SliderRow label={t("class_participation")} value={classParticipation} onChange={setClassParticipation} />
          </>
        ) : (
          <>
            <SliderRow label={t("internal_marks")} value={internalMarks} onChange={setInternalMarks} />
            <SliderRow label={t("study_hours")} value={studyHours} onChange={setStudyHours} min={0} max={25} suffix="h" />
            <SliderRow label={t("assignments")} value={assignmentRate} onChange={setAssignmentRate} />
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-foreground">{t("prev_semester")}</label>
                <button
                  onClick={() => setPrevSemMarks(prevSemMarks === null ? 70 : null)}
                  className="text-xs text-teal-400 hover:text-purple-300"
                >
                  {prevSemMarks === null ? "Add" : "Remove"}
                </button>
              </div>
              {prevSemMarks !== null && (
                <input
                  type="range" min={0} max={100}
                  value={prevSemMarks}
                  onChange={(e) => setPrevSemMarks(Number(e.target.value))}
                  className="w-full accent-teal-500 h-2"
                />
              )}
              {prevSemMarks !== null && (
                <p className="text-right text-sm font-bold gradient-text">{prevSemMarks}%</p>
              )}
            </div>
          </>
        )}

        <button
          onClick={handlePredict}
          disabled={loading}
          className="w-full py-3.5 rounded-xl gradient-primary text-white font-semibold text-sm hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg glow-primary"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>{t("run_prediction")} <Sparkles className="w-4 h-4" /></>
          )}
        </button>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-4 animate-slide-up">
          {/* Score Card */}
          <div className="pro-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-foreground">{t("your_prediction")}</h2>
              <span className={`px-3 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r ${riskColors[result.riskLevel]}`}>
                {result.riskLevel}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="text-center p-3 rounded-xl bg-white/5">
                <p className="text-xs text-muted-foreground mb-1">{t("predicted")}</p>
                <p className="text-3xl font-extrabold text-foreground">
                  <CountUp end={result.predictedScore} decimals={1} />
                </p>
              </div>
              <div className="text-center p-3 rounded-xl bg-white/5">
                <p className="text-xs text-muted-foreground mb-1">{t("target")}</p>
                <p className="text-3xl font-extrabold gradient-text">{targetScore}</p>
              </div>
              <div className="text-center p-3 rounded-xl bg-white/5">
                <p className="text-xs text-muted-foreground mb-1">{t("feasibility")}</p>
                <p className="text-3xl font-extrabold text-foreground">
                  <CountUp end={result.feasibility} suffix="%" />
                </p>
              </div>
            </div>

            {/* Factor breakdown */}
            <div className="space-y-2">
              {result.factors.filter(f => f.weight > 0).map((f) => (
                <div key={f.name} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-28 truncate">{f.name}</span>
                  <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        f.name === result.biggestWeakness ? "bg-gradient-to-r from-red-500 to-rose-500" : "gradient-primary"
                      }`}
                      style={{ width: `${(f.value / f.max) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-foreground w-10 text-right">
                    {Math.round((f.value / f.max) * 100)}%
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-white/5 text-sm">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span className="text-muted-foreground">{t("biggest_weakness")}:</span>
              <span className="font-bold text-foreground">{result.biggestWeakness}</span>
            </div>
          </div>

          {/* AI Vibe Check */}
          <div className="pro-card p-5">
            <h3 className="font-bold text-foreground flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-teal-400" />
              {t("vibe_check")}
              <span className="text-[10px] text-muted-foreground font-normal ml-auto flex items-center gap-1">
                <Brain className="w-3 h-3" /> Gemini AI
              </span>
            </h3>
            {aiLoading && !vibeCheck ? (
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <div className="w-4 h-4 border-2 border-teal-400 border-t-transparent rounded-full animate-spin" />
                Analyzing your data...
              </div>
            ) : vibeCheck ? (
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{vibeCheck}</p>
            ) : (
              <p className="text-sm text-muted-foreground italic">AI analysis will appear here...</p>
            )}
          </div>

          {/* AI Study Roadmap */}
          {aiRoadmapText && (
            <div className="pro-card p-5">
              <h3 className="font-bold text-foreground flex items-center gap-2 mb-3">
                📋 AI Study Roadmap
                <span className="text-[10px] text-muted-foreground font-normal ml-auto flex items-center gap-1">
                  <Brain className="w-3 h-3" /> Gemini AI
                </span>
              </h3>
              <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{aiRoadmapText}</div>
            </div>
          )}

          {/* Structured Roadmap */}
          {roadmap.length > 0 && (
            <div>
              <h3 className="font-bold text-foreground flex items-center gap-2 mb-4">
                📋 {t("roadmap")}
              </h3>
              <RoadmapTimeline roadmap={roadmap} />
            </div>
          )}
        </div>
      )}

      {/* History Toggle */}
      {predictionHistory.length > 0 && (
        <div>
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <History className="w-4 h-4" />
            {t("history")} ({predictionHistory.length})
            {showHistory ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showHistory && (
            <div className="mt-3 space-y-2 animate-fade-in">
              {predictionHistory.slice(0, 10).map((p) => (
                <div key={p.id} className="pro-card p-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {p.predicted_score.toFixed(1)} → {p.target_score}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(p.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold text-white bg-gradient-to-r ${riskColors[p.risk_level] || riskColors.MEDIUM}`}>
                    {p.risk_level}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
