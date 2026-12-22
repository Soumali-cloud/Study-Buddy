import Logo from "./Logo";

const LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#app", label: "Try it" },
];

const STACK = ["Next.js", "TypeScript", "Tailwind CSS", "Google Gemini"];

export default function SiteFooter() {
  return (
    <footer className="border-t border-stone-200 bg-white/60">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:grid-cols-[1.4fr_1fr_1fr] sm:px-8">
        <div className="flex flex-col gap-3">
          <a href="#top" className="flex items-center gap-3" aria-label="Back to top">
            <Logo size={32} />
            <span className="font-display text-lg font-bold tracking-tight">Study Buddy</span>
          </a>
          <p className="max-w-xs text-sm leading-relaxed text-stone-500">
            Turn any lecture into notes, flashcards and a quiz, then review it right before you would forget.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-col gap-2 text-sm">
          <p className="font-semibold text-stone-900">Explore</p>
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="w-fit text-stone-500 transition hover:text-indigo-600">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex flex-col gap-2 text-sm">
          <p className="font-semibold text-stone-900">Built with</p>
          <ul className="flex flex-col gap-2 text-stone-500">
            {STACK.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-stone-200">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-4 text-xs text-stone-400 sm:flex-row sm:justify-between sm:px-8">
          {/* Fixed year on purpose: reading the clock here breaks Next.js static prerendering (Cache Components). */}
          <p>© 2026 Study Buddy. A student portfolio project.</p>
          <p>Your flashcard progress is stored only in this browser. AI answers can contain mistakes, so double-check important facts.</p>
        </div>
      </div>
    </footer>
  );
}
