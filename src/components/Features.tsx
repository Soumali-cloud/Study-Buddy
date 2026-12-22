import type { ReactNode } from "react";

/**
 * Only features that exist today are listed. Keeping this honest matters: it is the page
 * recruiters and classmates read first, and it should match what the app really does.
 */
interface Feature {
  title: string;
  text: string;
  points: string[];
  icon: ReactNode;
}

// Small inline icons (24x24, stroke style) so no extra image or icon library is needed.
const icon = (path: ReactNode) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {path}
  </svg>
);

const FEATURES: Feature[] = [
  {
    title: "Lecture video to notes",
    text: "Paste a YouTube link and the AI watches it for you, listening to what is said and reading what is shown on slides or the whiteboard.",
    points: ["Structured notes with timestamps", "Key terms and formulas pulled out", "Pick a start and end time to cover just one section"],
    icon: icon(<><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m10 9.5 5 2.5-5 2.5v-5Z" /></>),
  },
  {
    title: "Easy explanations",
    text: "Get the topic explained clearly, written for your level. Change the difficulty slider any time you start a new session.",
    points: [
      "Beginner: plain words, everyday analogies, every term defined",
      "Intermediate: how the ideas connect, with a worked example",
      "Exam-level: precise revision sheet with formulas and common pitfalls",
    ],
    icon: icon(<><path d="M9 18h6" /><path d="M10 21h4" /><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z" /></>),
  },
  {
    title: "Flashcards that return when you are about to forget",
    text: "Each lecture becomes a deck of 8 to 12 flashcards, one idea per card. You rate every card and the SM-2 spaced-repetition algorithm decides when it comes back.",
    points: ["Rate each card: Again, Hard, Good or Easy", "See the next review date before you choose", "Cards you miss come back later in the same session"],
    icon: icon(<><rect x="3" y="7" width="14" height="12" rx="2.5" /><path d="M7 7V6a2.5 2.5 0 0 1 2.5-2.5H18A2.5 2.5 0 0 1 20.5 6v8A2.5 2.5 0 0 1 18 16.5h-1" /></>),
  },
  {
    title: "Quizzes that test real understanding",
    text: "Every quiz mixes question types, so you practise both recognising and recalling.",
    points: [
      "6 multiple-choice questions with instant right/wrong feedback and an explanation of the answer",
      "2 short-answer questions: write your own answer, then compare with a model answer",
      "Final score and a progress bar as you go",
    ],
    icon: icon(<><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8" /><path d="M12 17h.01" /></>),
  },
  {
    title: "Weak topics, revealed",
    text: "Each question is tagged with a topic, so after the quiz you see exactly where you are strong and where you need more work.",
    points: ["Accuracy per topic, weakest first", "A clear \"needs work\" flag below 60%", "Retake the quiz to check you have improved"],
    icon: icon(<><path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M22 20H2" /></>),
  },
  {
    title: "Ask questions about your notes",
    text: "Stuck on one idea? Ask in your own words and get an answer based on the notes you are studying, not a random web answer.",
    points: ["Follow-up questions remember the conversation", "Quick starter questions if you do not know what to ask", "If your notes do not cover it, it says so instead of guessing"],
    icon: icon(<><path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12Z" /><path d="M9 11h6" /><path d="M9 14h3.5" /></>),
  },
  {
    title: "Or just paste your own notes",
    text: "No video? Paste lecture notes and get the same explanation, flashcards, quiz and Q&A.",
    points: ["Works with typed or copied notes", "Math is typeset properly, like O(log n)"],
    icon: icon(<><path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v5h5" /><path d="M9 13h6" /><path d="M9 17h6" /></>),
  },
  {
    title: "Private, and made for phone and laptop",
    text: "No account needed to start. The layout adapts to your screen, so you can review flashcards on the bus and read notes at your desk.",
    points: ["Flashcard progress stays in your own browser", "Same experience on phone and laptop"],
    icon: icon(<><rect x="8" y="3" width="8" height="18" rx="2" /><path d="M2 8v7a2 2 0 0 0 2 2h2" /><path d="M22 8v7a2 2 0 0 1-2 2h-2" /></>),
  },
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-24 border-t border-stone-200 py-12 lg:py-16">
      <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Everything you need to learn a lecture</h2>
      <p className="mt-2 max-w-2xl text-stone-600">
        From the first minute of the video to the moment you remember it weeks later, here is what Study Buddy does for you.
      </p>

      {/* Plain, non-interactive blocks: no hover effects or button styling, because nothing here is clickable. */}
      <ul className="mt-10 grid gap-x-10 gap-y-10 md:grid-cols-2">
        {FEATURES.map((f) => (
          <li key={f.title} className="flex gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
              {f.icon}
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-lg font-bold leading-snug tracking-tight">{f.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-stone-600">{f.text}</p>
              <ul className="mt-3 flex flex-col gap-1.5 text-sm text-stone-500">
                {f.points.map((p) => (
                  <li key={p} className="flex gap-2">
                    <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-indigo-400" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
