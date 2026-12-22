import Logo from "./Logo";

/**
 * Sticky top bar. Links are real anchors to sections on this page, so they work without JavaScript.
 * The "Start learning" link is styled as a button because it is the page's main call to action.
 */
export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/70 bg-[#faf8f5]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-8">
        <a href="#top" className="flex items-center gap-3" aria-label="Study Buddy home">
          <Logo size={36} />
          <span className="font-display text-xl font-bold tracking-tight">Study Buddy</span>
        </a>

        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
          <a href="#how-it-works" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-900 sm:block">
            How it works
          </a>
          <a href="#features" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-900 sm:block">
            Features
          </a>
          <a
            href="#app"
            className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            Start learning
          </a>
        </nav>
      </div>
    </header>
  );
}
