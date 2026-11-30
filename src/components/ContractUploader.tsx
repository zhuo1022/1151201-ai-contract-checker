"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type DragEvent, type FormEvent } from "react";
import type { ReviewResponse } from "@/lib/review-types";
import ReviewResult from "./ReviewResult";
import { btnPrimary } from "./ui";

const ACCEPT = ".pdf,.docx,.txt";
const MAX_SIZE = 4 * 1024 * 1024;

function formatSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function ContractUploader() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ReviewResponse | null>(null);

  function pickFile(next: File | undefined) {
    setError(null);
    if (!next) return;
    if (next.size > MAX_SIZE) {
      setError("檔案不可超過 4MB");
      return;
    }
    setFile(next);
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragging(false);
    pickFile(e.dataTransfer.files[0]);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file || loading) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/review", { method: "POST", body });
      if (res.status === 401) {
        router.push("/login?next=/review");
        return;
      }
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error ?? `審查失敗（HTTP ${res.status}）`);
      }
      setResult(data as ReviewResponse);
      // 讓「我的合約」列表下次進入時拿到新資料
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "發生未知錯誤");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex w-full flex-col gap-10">
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`shadow-sheet relative flex cursor-pointer flex-col items-center justify-center gap-3 border-2 border-dashed px-6 py-14 text-center transition-colors ${
            dragging ? "border-accent bg-accent-soft/60" : "border-rule bg-sheet hover:border-ink-muted"
          }`}
        >
          <input type="file" accept={ACCEPT} className="sr-only" onChange={(e) => pickFile(e.target.files?.[0])} />
          {/* 文件圖示 */}
          <span aria-hidden className="relative mb-1 h-14 w-11 border border-ink-muted bg-sheet">
            <span className="absolute top-0 right-0 h-3 w-3 border-b border-l border-ink-muted bg-paper-2" />
            <span className="absolute top-5 right-2 left-2 h-px bg-rule" />
            <span className="absolute top-7 right-2 left-2 h-px bg-rule" />
            <span className="absolute top-9 right-4 left-2 h-px bg-rule" />
          </span>
          {file ? (
            <>
              <span className="break-all font-serif text-lg font-semibold text-ink">{file.name}</span>
              <span className="font-mono text-xs text-ink-muted">{formatSize(file.size)}・點擊可更換檔案</span>
            </>
          ) : (
            <>
              <span className="font-serif text-lg font-semibold text-ink">將合約拖曳至此，或點擊選擇檔案</span>
              <span className="font-mono text-xs text-ink-muted">PDF・DOCX・TXT ／ 最大 4MB</span>
            </>
          )}
        </label>

        <button type="submit" disabled={!file || loading} className={`${btnPrimary} w-full`}>
          {loading ? "AI 逐條審閱中，約需 30–60 秒…" : "開始審查"}
        </button>

        {error && (
          <p role="alert" className="border-l-2 border-redpen bg-redpen-soft px-4 py-3 font-serif text-sm text-redpen">
            ✎ {error}
          </p>
        )}
      </form>

      {result && (
        <div className="flex flex-col gap-4">
          <ReviewResult result={result} />
          <Link href="/reviews" className="self-end font-serif text-sm text-accent underline underline-offset-4 hover:no-underline">
            查看所有審查紀錄 →
          </Link>
        </div>
      )}
    </div>
  );
}
