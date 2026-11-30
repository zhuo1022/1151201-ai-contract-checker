// 紙張風格的共用元件與樣式，讓 landing page 與登入後頁面保持一致
import Link from "next/link";
import type { ReactNode } from "react";

export const btnPrimary =
  "group inline-flex h-12 items-center justify-center gap-2 rounded-sm bg-ink px-6 font-serif font-semibold tracking-wide text-paper shadow-[3px_3px_0_0_var(--redpen)] transition-all hover:translate-x-px hover:translate-y-px hover:shadow-[2px_2px_0_0_var(--redpen)] disabled:pointer-events-none disabled:opacity-40";

export const btnSmall =
  "inline-flex h-9 items-center rounded-sm bg-ink px-4 font-serif text-sm font-semibold text-paper shadow-[2px_2px_0_0_var(--redpen)] transition-all hover:translate-x-px hover:translate-y-px hover:shadow-[1px_1px_0_0_var(--redpen)]";

export const linkUnderline =
  "font-serif text-ink underline decoration-rule decoration-2 underline-offset-[6px] transition-colors hover:decoration-ink";

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`font-mono text-xs tracking-[0.25em] text-ink-muted uppercase ${className}`}>{children}</p>;
}

export function PrimaryLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={btnPrimary}>
      {children}
      <span aria-hidden className="transition-transform group-hover:translate-x-1">
        →
      </span>
    </Link>
  );
}

/** 登入後頁面的標題區：小標 + 宋體大標 + 說明 */
export function PageHeading({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-b-4 rule-double pb-6">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="font-serif text-3xl font-black tracking-tight text-ink sm:text-4xl">{title}</h1>
      {children && <p className="font-serif leading-7 text-ink-muted">{children}</p>}
    </div>
  );
}
