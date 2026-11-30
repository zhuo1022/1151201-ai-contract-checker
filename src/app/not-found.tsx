import Link from "next/link";
import { Eyebrow } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-24">
      <div className="shadow-sheet relative w-full max-w-md border border-rule bg-sheet px-8 py-12 text-center">
        <div
          aria-hidden
          className="mx-auto mb-8 w-fit rotate-[-8deg] rounded-sm border-[3px] border-redpen px-4 py-1.5 font-serif text-xl font-black tracking-[0.3em] text-redpen"
        >
          查無此件
        </div>
        <Eyebrow>Error 404</Eyebrow>
        <h1 className="mt-3 font-serif text-2xl font-black text-ink">找不到這份文件</h1>
        <p className="mt-3 font-serif leading-7 text-ink-muted">文件可能已被移除，或你沒有查看的權限。</p>
        <Link href="/reviews" className="mt-8 inline-block font-serif text-accent underline underline-offset-4 hover:no-underline">
          回到我的合約
        </Link>
      </div>
    </main>
  );
}
