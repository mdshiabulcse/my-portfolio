import type { ReactNode } from "react";

export function PageContainer({ children, narrow }: { children: ReactNode; narrow?: boolean }) {
  return <div className={`mx-auto px-4 pb-6 pt-6 md:px-9 md:pt-10 ${narrow ? "max-w-3xl" : "max-w-6xl"}`}>{children}</div>;
}
