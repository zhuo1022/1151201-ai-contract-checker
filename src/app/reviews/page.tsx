import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { listMyReviews } from "@/lib/reviews";
import { SeverityBadge, formatDateTime } from "@/components/ReviewResult";
import { PageHeading, PrimaryLink } from "@/components/ui";

export const metadata: Metadata = { title: "我的合約｜AI 合約審查器" };

async function ReviewList() {
  const reviews = await listMyReviews();
  if (!reviews) redirect("/login?next=/reviews");

  if (reviews.length === 0) {
    return (
      <div className="flex flex-col items-center gap-6 border-2 border-dashed border-rule bg-sheet px-6 py-16 text-center">
        <p className="font-serif text-ink-muted">目前還沒有任何審查紀錄。</p>
        <PrimaryLink href="/review">上傳第一份合約</PrimaryLink>
      </div>
    );
  }

  return (
    <div className="shadow-sheet border border-rule bg-sheet">
      {/* 像檔案目錄的表頭 */}
      <div className="hidden grid-cols-[3rem_1fr_7rem_9rem] gap-4 border-b-4 rule-double px-6 py-3 font-mono text-[10px] tracking-[0.2em] text-ink-muted sm:grid">
        <span>NO.</span>
        <span>合約</span>
        <span>風險</span>
        <span className="text-right">日期</span>
      </div>
      <ol className="divide-y divide-dashed divide-rule">
        {reviews.map((r, i) => (
          <li key={r.id}>
            <Link
              href={`/reviews/${r.id}`}
              className="group grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-2 px-6 py-5 transition-colors hover:bg-accent-soft/40 sm:grid-cols-[3rem_1fr_7rem_9rem] sm:items-center"
            >
              <span className="row-span-2 font-mono text-sm text-ink-muted sm:row-span-1">{String(reviews.length - i).padStart(3, "0")}</span>
              <div className="min-w-0">
                <p className="font-serif font-semibold text-ink group-hover:underline group-hover:underline-offset-4">{r.contractType}</p>
                <p className="truncate font-mono text-xs text-ink-muted">{r.fileName}</p>
              </div>
              <div className="flex items-center gap-2 sm:flex-col sm:items-start sm:gap-1">
                <SeverityBadge level={r.overallRisk} />
                <span className="font-serif text-xs text-ink-muted">{r.riskCount} 項風險</span>
              </div>
              <span className="col-start-2 font-mono text-xs text-ink-muted sm:col-start-auto sm:text-right">{formatDateTime(r.createdAt)}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

function ListSkeleton() {
  return <div className="h-72 animate-pulse border border-rule bg-sheet" />;
}

export default function ReviewsPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 py-12 sm:px-8 sm:py-16">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex-1">
          <PageHeading eyebrow="檔案目錄・Archive" title="我的合約">
            所有審查過的合約都保存在這裡，只有你看得到。
          </PageHeading>
        </div>
      </div>
      <Suspense fallback={<ListSkeleton />}>
        <ReviewList />
      </Suspense>
      <Link href="/review" className="self-start font-serif text-sm text-accent underline underline-offset-4 hover:no-underline">
        ＋ 審查新的合約
      </Link>
    </main>
  );
}
