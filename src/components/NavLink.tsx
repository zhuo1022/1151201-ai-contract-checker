"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// 目前頁面以紅筆底線標示
export default function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || (href !== "/" && pathname.startsWith(href + "/"));

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`border-b-2 py-1 font-serif text-sm transition-colors ${
        active ? "border-redpen font-semibold text-ink" : "border-transparent text-ink-muted hover:border-rule hover:text-ink"
      }`}
    >
      {children}
    </Link>
  );
}
