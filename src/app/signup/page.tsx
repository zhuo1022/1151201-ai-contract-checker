import type { Metadata } from "next";
import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";
import AuthFormSkeleton from "@/components/AuthFormSkeleton";

export const metadata: Metadata = { title: "註冊｜AI 合約審查器" };

async function SignupForm({ searchParams }: { searchParams: PageProps<"/signup">["searchParams"] }) {
  const { next } = await searchParams;
  return <AuthForm mode="signup" next={typeof next === "string" ? next : undefined} />;
}

export default function SignupPage(props: PageProps<"/signup">) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <Suspense fallback={<AuthFormSkeleton />}>
        <SignupForm searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
