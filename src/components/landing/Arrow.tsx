/** Freccia disegnata usata dai pulsanti principali della landing. */
export function Arrow() {
  return (
    <svg className="lp-arrow" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M1 6h8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M4.5 2.5 8 6l-3.5 3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
