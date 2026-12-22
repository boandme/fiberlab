export function Logo({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className={className}>
      <rect width="32" height="32" rx="8" fill="#5b3fd6" />
      <path d="M4 10c6 3 18-3 24 0M4 16c6 3 18-3 24 0M4 22c6 3 18-3 24 0" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="13" r="1.8" fill="#ffd166" />
      <circle cx="21" cy="19.5" r="1.4" fill="#ffd166" />
    </svg>
  );
}
