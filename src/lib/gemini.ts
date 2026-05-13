/**
 * GradeX AI Service — powered by Gemini
 *
 * Handles two main features:
 *   1. AskGradex chat — conversational AI study assistant
 *   2. Prediction analysis — AI vibe check + study roadmap
 */

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: { message: string };
}

async function callGemini(prompt: string, systemInstruction?: string): Promise<string> {
  if (!GEMINI_API_KEY) {
    return "⚠️ Gemini API key not configured. Add VITE_GEMINI_API_KEY to your .env file.";
  }

  try {
    const body: Record<string, unknown> = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1024,
        topP: 0.9,
      },
    };

    if (systemInstruction) {
      body.systemInstruction = {
        parts: [{ text: systemInstruction }],
      };
    }

    const res = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      throw new Error(errData?.error?.message || `HTTP ${res.status}`);
    }

    const data: GeminiResponse = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return text || "I couldn't generate a response. Please try again.";
  } catch (err) {
    console.error("Gemini API error:", err);
    return `❌ AI Error: ${err instanceof Error ? err.message : "Unknown error"}. Check your API key and try again.`;
  }
}

/* ═══════════════════════════════════════════
   AskGradex — Conversational study assistant
   ═══════════════════════════════════════════ */

const GRADEX_SYSTEM = `You are GradeX AI, a friendly and smart academic assistant built for Indian students (both school and college).

Your personality:
- Concise but thorough — give clear, actionable answers
- Use casual Gen-Z language when appropriate (but stay professional)
- Use emojis sparingly for warmth 📚
- Always encourage the student
- Format answers with bullet points and headers when helpful

You help with:
- Explaining concepts (DSA, Math, Physics, Chemistry, OOPS, DBMS)
- Study strategies and time management
- Exam preparation tips
- Understanding difficult topics
- Motivation and mental health during exams

Important rules:
- Keep responses under 300 words unless the question requires detail
- If asked about something you're unsure about, say so honestly
- Never generate harmful or inappropriate content
- Focus on CBSE/ICSE for school students and B.Tech syllabi for college students`;

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function askGradex(
  message: string,
  history: ChatMessage[] = [],
  context?: { branch?: string; year?: number; studentType?: string }
): Promise<string> {
  // Build context-aware prompt
  let contextStr = "";
  if (context?.branch) {
    contextStr = `\n\nStudent context: ${context.studentType === "school" ? "School" : "College"} student, ${context.branch}, Year/Class ${context.year}.`;
  }

  const historyStr = history
    .slice(-6) // Keep last 6 messages for context
    .map((m) => `${m.role === "user" ? "Student" : "GradeX AI"}: ${m.content}`)
    .join("\n");

  const prompt = historyStr
    ? `Previous conversation:\n${historyStr}\n\nStudent: ${message}${contextStr}\n\nGradeX AI:`
    : `Student: ${message}${contextStr}\n\nGradeX AI:`;

  return callGemini(prompt, GRADEX_SYSTEM);
}

/* ═══════════════════════════════════════════
   Prediction AI — Vibe check + Roadmap
   ═══════════════════════════════════════════ */

export interface PredictionInput {
  attendance: number;
  internalMarks: number;
  studyHours: number;
  assignmentRate: number;
  predictedScore: number;
  targetScore: number;
  gap: number;
  riskLevel: string;
  biggestWeakness: string;
  branch: string;
  studentType: string;
}

export async function generateVibeCheck(input: PredictionInput): Promise<string> {
  const prompt = `Analyze this student's academic performance and give a "Vibe Check" — a brief, honest, motivating assessment.

Student Profile:
- Track: ${input.studentType === "school" ? "School" : "College"} — ${input.branch}
- Attendance: ${input.attendance}%
- Internal Marks: ${input.internalMarks}%
- Study Hours/Week: ${input.studyHours}h
- Assignment Completion: ${input.assignmentRate}%
- Predicted Score: ${input.predictedScore}
- Target Score: ${input.targetScore}
- Gap: ${input.gap > 0 ? "+" : ""}${input.gap.toFixed(1)} (${input.gap > 0 ? "below target" : "on track"})
- Risk Level: ${input.riskLevel}
- Biggest Weakness: ${input.biggestWeakness}

Give a response with:
1. **Vibe Check** (1-2 sentences — honest but encouraging, use casual tone)
2. **Key Insight** (1 sentence — the most important thing they need to know)
3. **Quick Fix** (1 actionable step they can do THIS WEEK)

Keep it under 100 words total. Use 1-2 emojis.`;

  return callGemini(prompt, "You are a friendly academic advisor. Be concise, honest, and motivating. Use casual Indian student language.");
}

export async function generateStudyRoadmap(input: PredictionInput): Promise<string> {
  const prompt = `Create a 4-week study roadmap for this student to close their academic gap.

Student Profile:
- Track: ${input.studentType === "school" ? "School" : "College"} — ${input.branch}
- Current Predicted: ${input.predictedScore} / Target: ${input.targetScore}
- Biggest Weakness: ${input.biggestWeakness}
- Current Study Hours: ${input.studyHours}h/week
- Attendance: ${input.attendance}%
- Risk Level: ${input.riskLevel}

Create a roadmap with:
- **Week 1**: Focus area + daily goal
- **Week 2**: Focus area + daily goal
- **Week 3**: Focus area + daily goal
- **Week 4**: Revision + exam strategy

Keep each week to 2-3 lines. Be specific to their branch/subjects. Total under 200 words.`;

  return callGemini(prompt, "You are an expert academic planner for Indian students. Give specific, actionable study plans.");
}
