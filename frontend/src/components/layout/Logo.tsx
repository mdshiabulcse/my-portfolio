import { Link } from "@/i18n/navigation";

export function LeafMark({ size = 28 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-forest"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 24 24" width={size * 0.64} height={size * 0.64}>
        <path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15" fill="#95D5B2" />
        <path d="M5 19L14 10" stroke="#2D6A4F" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function Logo({ name, className = "" }: { name: string; className?: string }) {
  return (
    <Link href="/" className={`font-heading flex items-center gap-2 text-[1.04rem] font-bold ${className}`}>
      <LeafMark />
      <span>{name}</span>
    </Link>
  );
}
