# GradeX

GradeX estimates your exam result from how you study now, then shows what is holding it back. It works for college students (CGPA out of 10) and school students (percentage).

## What it does

- **Predict:** enter your attendance, marks, study hours and assignments. You get an estimated score, the gap to your target, a risk level and your biggest weakness.
- **Study plan:** a four-week roadmap built around that weakness, with extra advice from Gemini if you add an API key.
- **Ask GradeX:** a chat assistant for study questions.
- **Quiz, resources and progress:** practise a subject, find material and follow your scores over time.
- **XP, streaks and a leaderboard** to keep you coming back.

The score comes from a fixed weighted formula in [`src/lib/predict.ts`](src/lib/predict.ts), not a trained model. Treat it as a guide, not a promise.

## Run it

You need Node.js 22 or newer.

```bash
git clone https://github.com/404Vardan/gradeX-final.git
cd gradeX-final
npm install
npm run dev
```

To look around without an account, choose **Try Demo Mode** on the sign-in page.

To use your own backend, create a Supabase project, run [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql), and set these in `.env`:

| Variable | What it is for |
|---|---|
| `VITE_SUPABASE_URL` | Your Supabase project address |
| `VITE_SUPABASE_ANON_KEY` | Its public anon key |
| `VITE_GEMINI_API_KEY` | Optional. Turns on the AI features |

Vite puts every `VITE_` variable into the public website, so use a Gemini key only on your own machine.

## Built with

React, TypeScript, Vite, Tailwind CSS, Three.js, Supabase and Gemini.

## License

Copyright (C) 2026 Vardan Desai. Released under the [GNU AGPL v3.0](LICENSE). If you run a modified version as a website, you must offer its source code to the people using it.
