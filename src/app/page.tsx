import Logo from "@/components/Logo";
import StudyApp from "@/components/StudyApp";

/**
 * Design decision: "how it works" is plain text with numbers, with no borders, shadows or pill
 * shapes. Anything that looks like a button must be one.
 */
const STEPS = [
  { title: "Drop a link", text: "A YouTube lecture or your own notes." },
  { title: "Get your study kit", text: "Notes, an explanation and smart flashcards." },
  { title: "Test yourself", text: "A quiz that shows your weak topics." },
];

/**
 * Responsive layout: one column on phones; from the `lg` breakpoint a two-column grid
 * (pitch on the left, sticky; the app on the right) so wide screens are used, not left empty.
 */
export default function Home() {
  return (
    <div className="relative isolate flex-1 overflow-hidden">
      {/* Decorative colour blobs: purely visual, hidden from assistive tech. */}
      <div aria-hidden className="pointer-events-none absolute -z-10 rounded-full blur-3xl -left-24 -top-24 h-96 w-96 bg-indigo-300/40" />
      <div aria-hidden className="pointer-events-none absolute -z-10 rounded-full blur-3xl -right-24 top-40 h-96 w-96 bg-orange-200/60" />
      <div aria-hidden className="pointer-events-none absolute -z-10 rounded-full blur-3xl left-1/3 top-[28rem] h-80 w-80 bg-fuchsia-200/40" />

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-8">
        <header className="flex items-center gap-3 pt-5 sm:pt-7">
          <Logo />
          <span className="font-display text-xl font-bold tracking-tight">Study Buddy</span>
        </header>

        <main className="grid gap-8 pb-12 pt-8 sm:pt-12 lg:grid-cols-[5fr_7fr] lg:gap-14 lg:pb-20">
          <div className="flex flex-col gap-8 lg:sticky lg:top-10 lg:self-start">
            <section className="rise flex flex-col gap-4 sm:gap-5">
              <p className="flex items-center gap-2 text-sm font-medium text-indigo-700">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-600" />
                </span>
                Your AI study companion
              </p>
              <h1 className="font-display text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-5xl xl:text-6xl">
                Learn any lecture,{" "}
                <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-orange-500 bg-clip-text text-transparent">
                  in minutes.
                </span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
                Paste a YouTube link. Get clean notes, flashcards that return right before you forget them, and a quiz
                that finds your weak spots.
              </p>
            </section>

            <ol className="rise grid gap-4 sm:grid-cols-3 lg:grid-cols-1" style={{ animationDelay: "120ms" }}>
              {STEPS.map((step, i) => (
                <li key={step.title} className="flex gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-stone-900 text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-semibold">{step.title}</p>
                    <p className="text-sm text-stone-500">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Gradient "border" made with a 1px padded wrapper behind the white card. */}
          <section
            className="rise min-w-0 self-start rounded-[24px] bg-gradient-to-br from-indigo-300 via-white to-orange-200 p-px shadow-2xl shadow-indigo-200/50 sm:rounded-[28px]"
            style={{ animationDelay: "240ms" }}
          >
            <div className="rounded-[23px] bg-white/90 p-4 backdrop-blur sm:rounded-[27px] sm:p-8">
              <StudyApp />
            </div>
          </section>
        </main>

        <p className="pb-8 text-center text-sm text-stone-400">
          Built with Next.js, Supabase and AI. Your progress is saved in this browser.
        </p>
      </div>
    </div>
  );
}
