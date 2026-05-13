// Supabase Edge Function: ask-gradex
// Deploy with: supabase functions deploy ask-gradex
// Set secret: supabase secrets set GEMINI_API_KEY=your_key

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY")!;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_INSTRUCTION = `You are GradeX AI, a friendly and smart academic assistant for Indian students (school and college).
- Be concise but thorough
- Use casual Gen-Z language when appropriate
- Use emojis sparingly
- Always encourage the student
- Keep responses under 300 words
- Focus on CBSE/ICSE for school, B.Tech syllabi for college
- Help with: concepts, study strategies, exam prep, motivation`;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { message, history, context } = await req.json();

    const historyStr = (history || [])
      .slice(-6)
      .map((m: { role: string; content: string }) =>
        `${m.role === "user" ? "Student" : "GradeX AI"}: ${m.content}`
      )
      .join("\n");

    const contextStr = context?.branch
      ? `\nStudent context: ${context.studentType === "school" ? "School" : "College"}, ${context.branch}, Year ${context.year}.`
      : "";

    const prompt = historyStr
      ? `Previous conversation:\n${historyStr}\n\nStudent: ${message}${contextStr}\n\nGradeX AI:`
      : `Student: ${message}${contextStr}\n\nGradeX AI:`;

    const res = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        generationConfig: { temperature: 0.7, maxOutputTokens: 1024, topP: 0.9 },
      }),
    });

    if (!res.ok) throw new Error(`Gemini error: ${res.status}`);
    const data = await res.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "I couldn't process that. Try again!";

    return new Response(JSON.stringify({ reply }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
