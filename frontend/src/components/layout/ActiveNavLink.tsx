"use client";

import type { ReactNode } from "react";
import { Link, usePathname } from "@/i18n/navigation";

export function ActiveNavLink({ href, children }: { href: string; children: ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex min-h-10 items-center rounded-full px-3.5 transition-colors ${
        active ? "bg-sage-light text-forest-deep" : "hover:bg-sage-light/70"
      }`}
    >
      {children}
    </Link>
  );
}
