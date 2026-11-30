"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, signup, type AuthFormState } from "@/app/actions/auth";
import { Eyebrow, btnPrimary } from "./ui";

type Mode = "login" | "signup";

const COPY: Record<
  Mode,
  { eyebrow: string; title: string; submit: string; pending: string; switchText: string; switchLink: string; switchHref: string }
> = {
  login: {
    eyebrow: "會員登入・Sign in",
    title: "歡迎回來",
    submit: "登入",
    pending: "登入中…",
    switchText: "還沒有帳號？",
    switchLink: "註冊",
    switchHref: "/signup",
  },
  signup: {
    eyebrow: "會員註冊・Sign up",
    title: "建立帳號",
    submit: "建立帳號",
    pending: "建立中…",
    switchText: "已經有帳號了？",
    switchLink: "登入",
    switchHref: "/login",
  },
};

// 像在紙上填寫的底線欄位
const inputClass =
  "h-11 w-full rounded-none border-0 border-b-2 border-rule bg-transparent px-1 font-mono text-ink outline-none transition-colors placeholder:text-ink-muted/50 focus:border-accent";

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-serif text-sm font-semibold text-ink">
        {label}
      </label>
      {children}
      {error ? <p className="font-serif text-sm text-redpen">✎ {error}</p> : hint ? <p className="font-serif text-xs text-ink-muted">{hint}</p> : null}
    </div>
  );
}

export default function AuthForm({ mode, next }: { mode: Mode; next?: string }) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(mode === "login" ? login : signup, undefined);
  const copy = COPY[mode];
  const switchHref = next ? `${copy.switchHref}?next=${encodeURIComponent(next)}` : copy.switchHref;

  return (
    <div className="relative w-full max-w-md">
      {/* 疊在後面的紙 */}
      <div aria-hidden className="absolute inset-0 translate-x-2 translate-y-2 rotate-[1.5deg] border border-rule bg-paper-2" />

      <div className="shadow-sheet relative border border-rule bg-sheet px-7 py-9 sm:px-10">
        <header className="mb-8 flex flex-col gap-2 border-b-4 rule-double pb-5">
          <Eyebrow>{copy.eyebrow}</Eyebrow>
          <h1 className="font-serif text-3xl font-black text-ink">{copy.title}</h1>
        </header>

        <form action={action} className="flex flex-col gap-6" noValidate>
          {next && <input type="hidden" name="next" value={next} />}

          <Field id="email" label="電子郵件" error={state?.fieldErrors?.email}>
            <input id="email" name="email" type="email" autoComplete="email" required defaultValue={state?.email} placeholder="you@example.com" className={inputClass} />
          </Field>

          <Field id="password" label="密碼" error={state?.fieldErrors?.password} hint={mode === "signup" ? "至少 8 個字元" : undefined}>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              className={inputClass}
            />
          </Field>

          {mode === "signup" && (
            <Field id="confirmPassword" label="確認密碼" error={state?.fieldErrors?.confirmPassword}>
              <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required className={inputClass} />
            </Field>
          )}

          {state?.error && (
            <p role="alert" className="border-l-2 border-redpen bg-redpen-soft px-3 py-2 font-serif text-sm text-redpen">
              {state.error}
            </p>
          )}

          <button type="submit" disabled={pending} className={`${btnPrimary} mt-2 w-full`}>
            {pending ? copy.pending : copy.submit}
          </button>
        </form>

        <p className="mt-8 border-t border-dashed border-rule pt-5 text-center font-serif text-sm text-ink-muted">
          {copy.switchText}
          <Link href={switchHref} className="ml-1 font-semibold text-accent underline underline-offset-4">
            {copy.switchLink}
          </Link>
        </p>
      </div>
    </div>
  );
}
