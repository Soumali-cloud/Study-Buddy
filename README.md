# AI Study Buddy

Turn a lecture into a study kit in minutes. Paste a **YouTube link** (or your own notes) and get:

- **Notes** written by AI that watches the video (speech *and* slides), with timestamps
- **An explanation** at the difficulty you pick: beginner, intermediate or exam-level
- **Flashcards** scheduled with the **SM-2 spaced-repetition algorithm**, so cards return just before you forget them
- **A quiz** (multiple choice + short answer) with a per-topic breakdown that shows your weak spots
- **Ask**: a Q&A chat grounded in your notes

> Status: work in progress. See [Roadmap](#roadmap).

## The problem

Students watch hours of lectures, then re-read notes passively, which is one of the least effective ways to learn. Active recall (quizzes) and spaced repetition (flashcards) work far better but take time to set up. This app generates both automatically from the material you already have.

## How it works

```
 YouTube link / pasted notes
            │
            ▼
   /api/video-notes ──► Markdown notes  (input adapter: everything becomes "notes")
            │
            ├──► /api/explain     explanation at chosen difficulty
            ├──► /api/flashcards  JSON cards ─► validated (Zod) ─► SM-2 scheduler (browser)
            ├──► /api/quiz        JSON quiz  ─► validated (Zod) ─► topic breakdown
            └──► /api/ask         answers grounded in the notes
```

## Tech choices (and why)

| Choice | Why |
| --- | --- |
| **Next.js (App Router) + TypeScript** | Server routes keep the API key off the browser; types catch data-shape bugs |
| **Tailwind CSS** | Fast, consistent UI; shared design tokens in `src/components/ui.ts` |
| **Gemini API (free tier)** | Reads YouTube videos natively, so no download/transcription pipeline. Provider is swappable via `LLM_PROVIDER` |
| **Zod** | LLM output is untrusted input: validated at the boundary, with retry |
| **SM-2 as a pure function** | No DB, clock or UI inside, so it is fully unit-tested (`src/lib/sm2.ts`) |
| **Vitest + GitHub Actions** | Lint, typecheck, tests and build run on every push |

### Reliability decisions

- Model fallback + retry with a pause when the free tier is overloaded (503/429).
- JSON repair for stray backslashes, and prompts that avoid LaTeX inside JSON.
- Per-visitor sliding-window rate limits protect the shared free AI quota (configurable via env vars; in-memory, so best-effort on serverless).
- Only canonical YouTube URLs (rebuilt from the 11-character video ID) are ever sent to the AI provider.
- Friendly error messages for users; raw provider errors are logged server-side only.
- Notes are wrapped in delimiters and marked untrusted in prompts (prompt-injection defence).

## Run locally

```bash
npm install
cp .env.example .env.local   # then add your free Gemini key from https://aistudio.google.com/apikey
npm run dev                  # http://localhost:3000
```

| Command | Purpose |
| --- | --- |
| `npm test` | Unit tests (Vitest) |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm run build` | Production build |

## Roadmap

- [x] Notes from YouTube, explanation, flashcards (SM-2), quiz, Ask
- [x] Per-visitor rate limiting (10/min, 60/hour, 8 videos/hour) before public launch
- [ ] Supabase auth + saved progress across devices
- [ ] Weak-topics tracker and progress dashboard with charts
- [ ] PDF and handwritten-photo input
- [ ] Classmate study: usage and score-improvement results

## Future improvements

AI grading of short answers, streaming responses, offline flashcard review, shared decks.
