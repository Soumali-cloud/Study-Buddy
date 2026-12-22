/**
 * Study Buddy mark: an open book with a small spark of "insight", on a gradient tile.
 * Inline SVG, so it is crisp at any size and needs no image request.
 */
export default function Logo({ size = 40 }: { size?: number }) {
  return (
    <span
      className="inline-flex items-center justify-center rounded-[28%] bg-gradient-to-br from-indigo-500 via-violet-600 to-fuchsia-500 shadow-lg shadow-indigo-300/60"
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg viewBox="0 0 32 32" width={size * 0.64} height={size * 0.64} fill="none">
        <path d="M3.5 9.5c3.7-1.4 7.4-1 11 1.3V26c-3.6-2.3-7.3-2.7-11-1.3V9.5Z" fill="white" fillOpacity="0.96" />
        <path d="M28.5 9.5c-3.7-1.4-7.4-1-11 1.3V26c3.6-2.3 7.3-2.7 11-1.3V9.5Z" fill="white" fillOpacity="0.72" />
        <path d="M25 1.8l1.1 2.7 2.7 1.1-2.7 1.1L25 9.4l-1.1-2.7-2.7-1.1 2.7-1.1L25 1.8Z" fill="#FDE68A" />
      </svg>
    </span>
  );
}
