/** A pleated filter seen edge-on: smoke particles on the left, clean air on the right. */
export function Logo({ className = "h-7 w-9" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 36 28" className={className}>
      <circle cx="4" cy="7" r="1.8" fill="#9b4410" />
      <circle cx="7" cy="15" r="1.4" fill="#9b4410" />
      <circle cx="3.5" cy="22" r="1.6" fill="#9b4410" />
      <path d="M13 2l6 4-6 4 6 4-6 4 6 4-6 4" fill="none" stroke="#1b2124" strokeWidth="2.2" strokeLinejoin="miter" />
      <path d="M24 8h10M24 14h10M24 20h10" stroke="#0a5c6b" strokeWidth="2.2" />
    </svg>
  );
}
