import type { Metadata } from "next";
import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";
import AuthFormSkeleton from "@/components/AuthFormSkeleton";

export const metadata: Metadata = { title: "登入｜AI 合約審查器" };

async function LoginForm({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { next } = await searchParams;
  return <AuthForm mode="login" next={typeof next === "string" ? next : undefined} />;
}

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <Suspense fallback={<AuthFormSkeleton />}>
        <LoginForm searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
