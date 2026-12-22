import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import StudyApp from "@/components/StudyApp";

/**
 * Design decision: "how it works" and "features" are plain text with numbers or icons, with no
 * borders, shadows or pill shapes. Anything that looks like a button must be one.
 */
const STEPS = [
  { title: "Drop a link", text: "A YouTube lecture or your own notes." },
  { title: "Get your study kit", text: "Notes, an explanation and smart flashcards." },
  { title: "Test yourself", text: "A quiz that shows your weak topics." },
];

const FEATURES = [
  { title: "Watches the video", text: "Reads the speech and the slides, with timestamps you can jump to." },
  { title: "Three difficulty levels", text: "From beginner explanations to exam-level revision sheets." },
  { title: "Spaced repetition", text: "SM-2 scheduling brings each card back just before you forget it." },
  { title: "Finds weak topics", text: "Every quiz ends with a per-topic breakdown of what to review." },
];

/**
 * Responsive layout: one column on phones; from the `lg` breakpoint a two-column grid
 * (pitch on the left, sticky; the app on the right) so wide screens are used, not left empty.
 */
export default function Home() {
  return (
    // overflow-x-clip (not hidden) keeps the blurred blobs from causing sideways scroll
    // without breaking the sticky header.
    <div id="top" className="relative isolate flex flex-1 flex-col overflow-x-clip">
      {/* Decorative colour blobs: purely visual, hidden from assistive tech. */}
      <div aria-hidden className="pointer-events-none absolute -z-10 rounded-full blur-3xl -left-24 -top-24 h-96 w-96 bg-indigo-300/40" />
      <div aria-hidden className="pointer-events-none absolute -z-10 rounded-full blur-3xl -right-24 top-40 h-96 w-96 bg-orange-200/60" />
      <div aria-hidden className="pointer-events-none absolute -z-10 rounded-full blur-3xl left-1/3 top-[28rem] h-80 w-80 bg-fuchsia-200/40" />

      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-8">
        <div className="grid gap-8 pb-12 pt-8 sm:pt-12 lg:grid-cols-[5fr_7fr] lg:gap-14 lg:pb-16">
          <div className="flex flex-col gap-8 lg:sticky lg:top-24 lg:self-start">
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

            <ol id="how-it-works" className="rise grid scroll-mt-24 gap-4 sm:grid-cols-3 lg:grid-cols-1" style={{ animationDelay: "120ms" }}>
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
            id="app"
            className="rise min-w-0 scroll-mt-24 self-start rounded-[24px] bg-gradient-to-br from-indigo-300 via-white to-orange-200 p-px shadow-2xl shadow-indigo-200/50 sm:rounded-[28px]"
            style={{ animationDelay: "240ms" }}
          >
            <div className="rounded-[23px] bg-white/90 p-4 backdrop-blur sm:rounded-[27px] sm:p-8">
              <StudyApp />
            </div>
          </section>
        </div>

        <section id="features" className="scroll-mt-24 border-t border-stone-200 py-12 lg:py-16">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Study smarter, not longer</h2>
          <p className="mt-2 max-w-xl text-stone-600">Everything you need to go from a lecture to remembering it.</p>
          <dl className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <div key={f.title} className="border-l-2 border-indigo-200 pl-4">
                <dt className="font-semibold">{f.title}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-stone-500">{f.text}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
