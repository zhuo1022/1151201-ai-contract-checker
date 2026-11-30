import type { ReactNode } from "react";
import type { ReviewResponse, Severity } from "@/lib/review-types";
import { Eyebrow } from "./ui";

const SEVERITY_LABEL: Record<Severity, string> = { low: "低", medium: "中", high: "高" };
const SEVERITY_STYLE: Record<Severity, string> = {
  low: "border-approve/40 bg-approve-soft text-approve",
  medium: "border-caution/40 bg-caution-soft text-caution",
  high: "border-redpen/40 bg-redpen-soft text-redpen",
};
const SEVERITY_BORDER: Record<Severity, string> = {
  low: "border-approve",
  medium: "border-caution",
  high: "border-redpen",
};

export function SeverityBadge({ level, prefix = "" }: { level: Severity; prefix?: string }) {
  return (
    <span className={`inline-block shrink-0 rounded-sm border px-2 py-0.5 font-serif text-xs font-semibold ${SEVERITY_STYLE[level]}`}>
      {prefix}
      {SEVERITY_LABEL[level]}風險
    </span>
  );
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("zh-TW", {
    timeZone: "Asia/Taipei",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

const NUMERALS = ["一", "二", "三", "四", "五", "六"];

function Section({ index, title, children }: { index: number; title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h3 className="font-serif text-lg font-black text-ink">
        {NUMERALS[index]}、{title}
      </h3>
      {children}
    </section>
  );
}

export default function ReviewResult({ result }: { result: ReviewResponse }) {
  const { analysis } = result;
  let sectionIndex = 0;

  return (
    <article className="shadow-sheet relative border border-rule bg-sheet px-6 py-9 font-serif sm:px-12 sm:py-12">
      {/* 審閱章 */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-6 right-6 hidden rotate-[-10deg] rounded-sm border-[3px] border-redpen px-3 py-1 text-center text-redpen opacity-80 sm:block"
      >
        <div className="text-sm font-black tracking-[0.3em]">審閱完成</div>
        <div className="font-mono text-[8px] tracking-[0.2em]">AI REVIEWED</div>
      </div>

      <header className="flex flex-col gap-3 border-b-4 rule-double pb-6 sm:pr-32">
        <Eyebrow>審閱報告・Review Report</Eyebrow>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-black text-ink sm:text-3xl">{analysis.contractType}</h2>
          <SeverityBadge level={analysis.overallRisk} prefix="整體" />
        </div>
        <dl className="flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs text-ink-muted">
          <div className="flex min-w-0 gap-2">
            <dt>檔案</dt>
            <dd className="break-all">
              <a href={result.fileUrl} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-4 hover:no-underline">
                {result.fileName}
              </a>
            </dd>
          </div>
          <div className="flex gap-2">
            <dt>日期</dt>
            <dd>{formatDateTime(result.createdAt)}</dd>
          </div>
        </dl>
      </header>

      <div className="mt-8 flex flex-col gap-10">
        <Section index={sectionIndex++} title="摘要">
          <p className="leading-8 text-ink">{analysis.summary}</p>
          {analysis.parties.length > 0 && (
            <p className="text-sm text-ink-muted">
              <span className="font-semibold text-ink">簽約方：</span>
              {analysis.parties.join("、")}
            </p>
          )}
        </Section>

        {analysis.keyTerms.length > 0 && (
          <Section index={sectionIndex++} title="重要條款">
            <dl className="divide-y divide-dashed divide-rule border-y border-rule">
              {analysis.keyTerms.map((term, i) => (
                <div key={i} className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr] sm:gap-6">
                  <dt className="text-sm font-semibold text-ink-muted">{term.title}</dt>
                  <dd className="leading-7 text-ink">{term.content}</dd>
                </div>
              ))}
            </dl>
          </Section>
        )}

        <Section index={sectionIndex++} title={`風險條款（${analysis.risks.length}）`}>
          {analysis.risks.length === 0 ? (
            <p className="text-ink-muted">未發現明顯風險條款。</p>
          ) : (
            <ol className="flex flex-col gap-5">
              {analysis.risks.map((risk, i) => (
                <li key={i} className={`border-l-[3px] pl-5 ${SEVERITY_BORDER[risk.severity]}`}>
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-semibold leading-7 text-ink">
                      <span className="mr-2 font-mono text-xs text-ink-muted">{String(i + 1).padStart(2, "0")}</span>
                      {risk.clause}
                    </p>
                    <SeverityBadge level={risk.severity} />
                  </div>
                  <p className="mt-2 leading-7 text-ink-muted">{risk.issue}</p>
                  <div className="mt-3 border border-dashed border-approve/50 bg-approve-soft/60 px-4 py-3 text-sm leading-7 text-ink">
                    <span className="mb-1 block font-mono text-[10px] tracking-widest text-approve">建議修改 ✎</span>
                    {risk.suggestion}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Section>

        {analysis.missingClauses.length > 0 && (
          <Section index={sectionIndex++} title="建議補充的條款">
            <ol className="flex flex-col gap-2 text-ink">
              {analysis.missingClauses.map((c, i) => (
                <li key={i} className="flex gap-3 leading-7">
                  <span className="shrink-0 text-ink-muted">（{i + 1}）</span>
                  <span>{c}</span>
                </li>
              ))}
            </ol>
          </Section>
        )}

        <Section index={sectionIndex++} title="整體建議">
          <p className="border-l-4 border-accent bg-accent-soft/60 px-5 py-4 leading-8 text-ink">{analysis.recommendation}</p>
        </Section>
      </div>

      <footer className="mt-12 flex flex-col gap-2 border-t border-dashed border-rule pt-5 text-xs text-ink-muted sm:flex-row sm:justify-between">
        <p>本報告由 AI 產生，僅供參考，不構成法律意見。重要合約請諮詢專業律師。</p>
        <p className="font-mono">— 完 —</p>
      </footer>
    </article>
  );
}
