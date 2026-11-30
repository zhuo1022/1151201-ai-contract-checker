import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getMyReview } from "@/lib/reviews";
import ReviewResult from "@/components/ReviewResult";

async function ReviewDetail({ params }: { params: PageProps<"/reviews/[id]">["params"] }) {
  const { id } = await params;
  // 不是自己的紀錄一律當作不存在
  const review = await getMyReview(id);
  if (!review) notFound();
  return <ReviewResult result={review} />;
}

export default function ReviewDetailPage(props: PageProps<"/reviews/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-12 sm:px-8 sm:py-16">
      <Link href="/reviews" className="self-start font-serif text-sm text-ink-muted transition-colors hover:text-ink">
        ← 返回我的合約
      </Link>
      <Suspense fallback={<div className="h-[600px] animate-pulse border border-rule bg-sheet" />}>
        <ReviewDetail params={props.params} />
      </Suspense>
    </main>
  );
}
