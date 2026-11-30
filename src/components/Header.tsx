import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/dal";
import { logout } from "@/app/actions/auth";
import Logo from "./Logo";
import NavLink from "./NavLink";
import { btnSmall } from "./ui";

// 讀 cookie 的部分放在 Suspense 裡，其餘的 header 可以先靜態輸出
async function UserMenu() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-4">
        <NavLink href="/login">登入</NavLink>
        <Link href="/signup?next=/review" className={btnSmall}>
          註冊
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-3 sm:gap-5">
      <nav className="flex items-center gap-3 sm:gap-5">
        <NavLink href="/review">審查合約</NavLink>
        <NavLink href="/reviews">我的合約</NavLink>
      </nav>
      <span aria-hidden className="hidden h-4 w-px bg-rule md:block" />
      <span className="hidden max-w-48 truncate font-mono text-xs text-ink-muted md:inline" title={user.email}>
        {user.email}
      </span>
      <form action={logout}>
        <button type="submit" className="font-serif text-sm text-ink-muted transition-colors hover:text-redpen">
          登出
        </button>
      </form>
    </div>
  );
}

export default function Header() {
  return (
    <header className="sticky top-0 z-20 border-b-4 rule-double bg-paper/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
        <Link href="/" className="group flex shrink-0 items-center gap-3">
          {/* 打勾印章 logo */}
          <Logo className="h-9 w-9 text-redpen transition-transform group-hover:-rotate-6" />
          <span className="hidden flex-col leading-none sm:flex">
            <span className="font-serif text-base font-black tracking-wider text-ink">AI 合約審查器</span>
            <span className="mt-1 font-mono text-[9px] tracking-[0.3em] text-ink-muted">CONTRACT REVIEW</span>
          </span>
        </Link>
        <Suspense fallback={<div className="h-6 w-40 animate-pulse rounded-sm bg-rule/60" />}>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}
