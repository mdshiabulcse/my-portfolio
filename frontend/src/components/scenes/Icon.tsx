const PATHS = {
  fish: <path d="M3 12c4-6 10-6 14 0-4 6-10 6-14 0zM17 12l4-4v8z" fill="currentColor" />,
  seed: (
    <path
      d="M12 21V11M12 11c0-4-3-6-7-6 0 4 3 6 7 6zM12 13c0-3 2-5 6-5 0 3-2 5-6 5z"
      stroke="currentColor"
      fill="none"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  wave: (
    <path
      d="M2 9c3-3 5 3 8 0s5 3 8 0 3 1 4 0M2 16c3-3 5 3 8 0s5 3 8 0 3 1 4 0"
      stroke="currentColor"
      fill="none"
      strokeWidth={2}
      strokeLinecap="round"
    />
  ),
  boat: (
    <path
      d="M3 16h18l-3 4H6zM12 3v12M12 4l6 9h-6"
      stroke="currentColor"
      fill="none"
      strokeWidth={2}
      strokeLinejoin="round"
    />
  ),
  lotus: (
    <path
      d="M12 20c-5 0-8-3-9-7 4 0 7 1 9 4 2-3 5-4 9-4-1 4-4 7-9 7zM12 17c-3-2-4-6 0-12 4 6 3 10 0 12z"
      fill="currentColor"
    />
  ),
  sun: (
    <>
      <circle cx={12} cy={12} r={5} fill="currentColor" />
      <path
        d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </>
  ),
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  return (
    <span className={`ic ${className}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false">
        {PATHS[name]}
      </svg>
    </span>
  );
}
