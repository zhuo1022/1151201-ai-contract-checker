import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="border-t-4 rule-double bg-paper-2/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-8">
        <p aria-hidden className="text-center font-serif text-xs tracking-[0.6em] text-ink-muted">
          （以下空白）
        </p>
        <div className="flex flex-col gap-3 border-t border-dashed border-rule pt-6 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Logo className="h-6 w-6 text-redpen" />
            <span className="font-serif">© AI 合約審查器</span>
          </div>
          <p className="font-serif">AI 審查結果僅供參考，不構成法律意見。</p>
          <p className="font-mono text-[10px] tracking-[0.3em]">END OF DOCUMENT</p>
        </div>
      </div>
    </footer>
  );
}
