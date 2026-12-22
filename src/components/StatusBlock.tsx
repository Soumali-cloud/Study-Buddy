import { cardClass } from "./ui";

export { cardClass };

/** Shared loading and error display for the three study panels. */
export function Loading({ label }: { label: string }) {
  return (
    <div role="status" className={`${cardClass} flex items-center gap-3 text-stone-600`}>
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
      {label}
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
      <p>{message}</p>
      <button onClick={onRetry} className="self-start rounded-lg bg-red-600 px-3 py-1.5 font-medium text-white hover:bg-red-700">
        Try again
      </button>
    </div>
  );
}
