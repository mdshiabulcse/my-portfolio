import type { ReactNode } from "react";

interface Props {
  title: ReactNode;
  subtitle?: string;
  as?: "h1" | "h2";
  action?: ReactNode;
  id?: string;
}

export function SectionHeading({ title, subtitle, as: Tag = "h2", action, id }: Props) {
  const size = Tag === "h1" ? "t-title" : "t-section";
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <Tag id={id} className={size}>
        {title}
        {subtitle && (
          <span className="font-sans ml-2 align-baseline text-[0.8125rem] font-medium text-muted">
            <span aria-hidden="true">— </span>
            {subtitle}
          </span>
        )}
      </Tag>
      {action}
    </div>
  );
}

export function Label({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`label mb-2.5 ${className}`}>{children}</div>;
}
