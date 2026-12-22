/**
 * Shared Tailwind class strings, so the look is defined in one place.
 * Design decision: a tiny set of "design tokens" (card, input, buttons, tabs) keeps every
 * screen consistent and makes a future restyle a one-file change.
 */
export const cardClass = "rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-6";

export const inputClass =
  "w-full rounded-xl border border-stone-200 bg-stone-50/60 p-3.5 font-normal text-stone-900 placeholder:text-stone-400 transition focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100";

export const primaryButton =
  "rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 font-semibold text-white shadow-lg shadow-indigo-300/50 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-300/60 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0";

export const secondaryButton =
  "rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-3 font-semibold text-indigo-700 transition hover:bg-indigo-100";

/** Segmented-control tabs: a soft grey track with a white "pill" for the active tab. */
export const tabTrack = "flex w-full gap-1 overflow-x-auto rounded-xl bg-stone-100 p-1 sm:inline-flex sm:w-auto sm:self-start";
export const tabClass = (active: boolean) =>
  `flex-1 whitespace-nowrap rounded-lg px-2 py-2 text-center text-[13px] font-medium transition sm:flex-none sm:px-4 sm:text-sm ${
    active ? "bg-white text-indigo-700 shadow-sm" : "text-stone-500 hover:text-stone-800"
  }`;
