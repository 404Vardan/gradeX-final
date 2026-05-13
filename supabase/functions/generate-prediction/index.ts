// Supabase Edge Function: generate-prediction
// Deploy with: supabase functions deploy generate-prediction
// Set secret: supabase secrets set GEMINI_API_KEY=your_key

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY")!;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PredictionInput {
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

async function callGemini(prompt: string, systemInstruction: string): Promise<string> {
  const res = await fetch(GEMINI_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      systemInstruction: { parts: [{ text: systemInstruction }] },
      generationConfig: { temperature: 0.7, maxOutputTokens: 1024, topP: 0.9 },
    }),
  });

  if (!res.ok) throw new Error(`Gemini error: ${res.status}`);
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { type, input }: { type: "vibe_check" | "roadmap"; input: PredictionInput } = await req.json();

    let result: string;

    if (type === "vibe_check") {
      result = await callGemini(
        `Analyze this student: Attendance ${input.attendance}%, Internal ${input.internalMarks}%, Study ${input.studyHours}h/week, Predicted ${input.predictedScore}, Target ${input.targetScore}, Risk ${input.riskLevel}, Weakness: ${input.biggestWeakness}, Branch: ${input.branch}. Give a brief vibe check (2-3 sentences, casual tone, 1-2 emojis).`,
        "You are a friendly academic advisor for Indian students. Be concise, honest, and motivating."
      );
    } else {
      result = await callGemini(
        `Create a 4-week study roadmap. Student: ${input.branch}, Predicted ${input.predictedScore}/${input.targetScore}, Weakness: ${input.biggestWeakness}, Study ${input.studyHours}h/week, Risk ${input.riskLevel}. Format: Week 1-4 with focus area and 2-3 daily tasks each. Under 200 words.`,
        "You are an expert academic planner for Indian students. Give specific, actionable study plans."
      );
    }

    return new Response(JSON.stringify({ result }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
