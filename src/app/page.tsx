import Link from "next/link";
import type { ReactNode } from "react";
import { Eyebrow, PrimaryLink, linkUnderline } from "@/components/ui";

// Landing page：公開、純靜態（不讀 cookie），整體做成「一份文件」的質感

const SIGNUP_HREF = "/signup?next=/review";

/* ───────────────────────── 共用小元件 ───────────────────────── */

function SectionHeading({ chapter, title, children }: { chapter: string; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <Eyebrow>{chapter}</Eyebrow>
      <h2 className="font-serif text-3xl leading-tight font-black text-ink sm:text-4xl">{title}</h2>
      {children && <p className="max-w-xl font-serif text-lg leading-8 text-ink-muted">{children}</p>}
    </div>
  );
}

/* ───────────────────────── 主視覺：被紅筆批註過的合約 ───────────────────────── */

function Clause({ no, children, note, level }: { no: string; children: ReactNode; note?: string; level?: "高" | "中" }) {
  return (
    <div className="grid gap-2 py-3 sm:grid-cols-[1fr_9.5rem] sm:gap-5">
      <p className="text-[15px] leading-7 text-ink">
        <span className="mr-2 font-semibold">{no}</span>
        {children}
      </p>
      {note && (
        <aside className="relative border-l-2 border-redpen pl-3 text-[13px] leading-5 text-redpen sm:border-l-0 sm:border-t sm:border-dashed sm:pt-1.5 sm:pl-0">
          <span className="mb-0.5 block font-mono text-[10px] tracking-widest">{level}風險 ✎</span>
          {note}
        </aside>
      )}
    </div>
  );
}

function ContractSheet() {
  return (
    <div className="relative mx-auto w-full max-w-xl lg:mx-0">
      {/* 疊在後面的紙 */}
      <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 rotate-[2.5deg] border border-rule bg-paper-2" />
      <div aria-hidden className="absolute inset-0 translate-x-1 translate-y-1.5 rotate-[-1.2deg] border border-rule bg-sheet" />

      <article
        aria-label="AI 審查過的租賃合約範例"
        className="animate-rise relative border border-rule bg-sheet px-6 py-8 font-serif shadow-sheet sm:px-9 sm:py-10"
      >
        <header className="mb-5 rule-double border-b-4 pb-5 text-center">
          <h3 className="text-xl font-black tracking-[0.4em] text-ink">房屋租賃契約書</h3>
          <p className="mt-2 text-xs tracking-wider text-ink-muted">出租人 王○○（甲方）・承租人 李○○（乙方）</p>
        </header>

        <div className="divide-y divide-dashed divide-rule">
          <Clause no="第一條">租賃標的：台北市中正區○○路一號三樓，租期一年。</Clause>
          <Clause no="第三條" level="高" note="日息 10% 遠高於合理範圍，建議改依法定遲延利率計算。">
            租金每月新台幣貳萬元整，<span className="redline">逾期一日加收租金百分之十</span>為違約金。
          </Clause>
          <Clause no="第四條" level="高" note="押金返還應明定期限，並附扣款明細。">
            押金為三個月租金，<span className="redline">甲方得視情況決定是否退還</span>。
          </Clause>
          <Clause no="第六條" level="中" note="應區分自然耗損與可歸責於乙方的損壞。">
            房屋任何損壞，<span className="marker">不論原因</span>，均由乙方負責修繕。
          </Clause>
        </div>

        <footer className="mt-6 flex items-end justify-between gap-6 text-xs text-ink-muted">
          <div className="flex flex-1 flex-col gap-4">
            <span className="border-b border-ink/40 pb-1">甲方簽章</span>
            <span className="border-b border-ink/40 pb-1">乙方簽章</span>
          </div>
          <span className="font-mono">— 1 —</span>
        </footer>

        {/* 審閱章：蓋在簽章欄上，不遮到批註 */}
        <div
          aria-hidden
          className="animate-stamp pointer-events-none absolute right-10 bottom-7 rotate-[-14deg] sm:right-16 rounded-md border-[3px] border-redpen px-3 py-1.5 text-center text-redpen opacity-90 outline-1 outline-offset-2 outline-redpen mix-blend-multiply sm:right-8 dark:mix-blend-normal"
          style={{ outlineStyle: "solid" }}
        >
          <div className="font-serif text-lg font-black tracking-[0.3em]">審閱完成</div>
          <div className="font-mono text-[9px] tracking-[0.2em]">AI REVIEWED · 3 RISKS</div>
        </div>
      </article>
    </div>
  );
}

function Hero() {
  return (
    <section className="border-b border-rule">
      <div className="mx-auto grid max-w-6xl items-center gap-16 px-4 py-16 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:py-24">
        <div className="flex flex-col gap-7">
          <h1 className="font-serif text-[2.4rem] leading-[1.2] font-black text-ink sm:text-6xl lg:text-[3.4rem] xl:text-6xl">
            簽名之前，
            <br />
            先讓 AI{" "}
            <span className="whitespace-nowrap">
              <span className="marker">逐條</span>讀過。
            </span>
          </h1>
          <p className="max-w-lg font-serif text-lg leading-8 text-ink-muted">
            上傳合約，一分鐘內找出對你不利的條款、標出風險等級，並附上可以直接拿去談判的修改文字。
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <PrimaryLink href={SIGNUP_HREF}>免費註冊，開始審查</PrimaryLink>
            <Link href="/login" className={linkUnderline}>
              已有帳號，登入
            </Link>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs text-ink-muted">
            <li>✓ PDF・Word・TXT</li>
            <li>✓ 約 30–60 秒完成</li>
            <li>✓ 合約只有你看得到</li>
          </ul>
        </div>
        <ContractSheet />
      </div>
    </section>
  );
}

/* ───────────────────────── 使用方式 ───────────────────────── */

const STEPS = [
  {
    numeral: "壹",
    title: "上傳合約",
    body: "拖曳 PDF、Word 或純文字檔。租約、勞動契約、合作協議、NDA 都可以。",
  },
  {
    numeral: "貳",
    title: "AI 逐條審閱",
    body: "以資深律師的角度閱讀全文，標記每一條可能讓你吃虧的約定，並評估嚴重程度。",
  },
  {
    numeral: "參",
    title: "帶著建議去談",
    body: "每個風險都附上具體修改文字，紀錄自動保存，隨時回來查看。",
  },
];

function HowItWorks() {
  return (
    <section className="border-b border-rule">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-20 sm:px-8 lg:py-28">
        <SectionHeading chapter="第一章　使用方式" title="三個步驟，像律師一樣讀合約。" />
        <ol className="grid gap-px overflow-hidden border border-rule bg-rule md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex flex-col gap-4 bg-sheet p-8">
              <span className="font-serif text-5xl font-black text-redpen">{step.numeral}</span>
              <h3 className="font-serif text-xl font-semibold text-ink">
                第{["一", "二", "三"][i]}條　{step.title}
              </h3>
              <p className="font-serif leading-7 text-ink-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────────────────── 審查報告內容（目錄樣式） ───────────────────────── */

const REPORT_TOC = [
  { title: "合約摘要與簽約方", desc: "一段話看懂這份合約在約定什麼。" },
  { title: "重要條款整理", desc: "金額、期限、付款方式、解約條件一次列清楚。" },
  { title: "風險條款與嚴重程度", desc: "高・中・低三級標示，先處理最要緊的。" },
  { title: "具體修改建議", desc: "不只說哪裡有問題，還告訴你怎麼改。" },
  { title: "建議補充的條款", desc: "合約裡沒寫、但應該寫進去的保障。" },
  { title: "整體簽約建議", desc: "適不適合簽？簽之前還要確認什麼？" },
];

const CHINESE_NUMERALS = ["一", "二", "三", "四", "五", "六"];

function ReportContents() {
  return (
    <section className="border-b border-rule bg-paper-2/60">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:py-28">
        <SectionHeading chapter="第二章　審查報告" title={<>每份合約，<br className="hidden lg:block" />一份完整的審閱報告。</>}>
          結構化的報告格式，讓你快速掌握重點，也方便轉傳給合作夥伴或律師討論。
        </SectionHeading>

        <div className="border border-rule bg-sheet p-6 font-serif shadow-sheet sm:p-10">
          <p className="mb-6 text-center text-sm font-semibold tracking-[0.5em] text-ink">目　錄</p>
          <ol className="flex flex-col gap-5">
            {REPORT_TOC.map((item, i) => (
              <li key={item.title}>
                <div className="flex items-baseline gap-2 text-ink">
                  <span className="shrink-0 font-semibold">
                    {CHINESE_NUMERALS[i]}、{item.title}
                  </span>
                  <span aria-hidden className="mb-1 flex-1 border-b-2 border-dotted border-rule" />
                  <span className="shrink-0 font-mono text-sm text-ink-muted">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <p className="mt-1 pl-7 text-sm text-ink-muted">{item.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 修訂模式範例 ───────────────────────── */

function TrackChanges() {
  return (
    <section className="border-b border-rule">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:py-28">
        <div className="order-2 border border-rule bg-sheet font-serif shadow-sheet lg:order-1">
          <div className="flex items-center justify-between border-b border-rule px-5 py-3 font-mono text-[11px] tracking-wider text-ink-muted">
            <span>修訂模式・TRACK CHANGES</span>
            <span>示意畫面</span>
          </div>
          <div className="flex flex-col gap-5 px-6 py-7 sm:px-8">
            <p className="font-semibold text-ink">第五條　提前終止</p>
            <p className="leading-8 text-ink">
              乙方
              <del className="bg-redpen-soft text-redpen decoration-redpen decoration-2">不得提前終止本契約，否則押金全數沒收並需支付剩餘租期全部租金</del>
              <ins className="bg-approve-soft text-approve no-underline">
                得於六十日前以書面通知甲方提前終止本契約，並支付相當於一個月租金之違約金；甲方應於點交後三十日內返還押金餘額
              </ins>
              。
            </p>
            <div className="flex gap-3 border-t border-dashed border-rule pt-4 text-sm">
              <span className="mt-0.5 font-mono text-xs text-redpen">AI 註</span>
              <p className="leading-6 text-ink-muted">
                原條文禁止承租人提前解約並要求支付全部剩餘租金，負擔明顯失衡。建議改為合理的通知期與違約金上限。
              </p>
            </div>
          </div>
        </div>

        <div className="order-1 flex flex-col gap-6 lg:order-2">
          <SectionHeading chapter="第三章　修改建議" title="不只指出問題，還寫好修改文字。">
            每一個風險都說明為什麼對你不利、應該怎麼改，並附上建議的條文寫法，拿著就能和對方討論。
          </SectionHeading>
          <dl className="flex flex-wrap gap-x-6 gap-y-2 font-serif text-sm">
            <div className="flex items-center gap-2">
              <dt className="h-3 w-6 bg-redpen-soft ring-1 ring-redpen/40" />
              <dd className="text-ink-muted">建議刪除</dd>
            </div>
            <div className="flex items-center gap-2">
              <dt className="h-3 w-6 bg-approve-soft ring-1 ring-approve/40" />
              <dd className="text-ink-muted">建議新增</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 保密條款 ───────────────────────── */

const PRIVACY = [
  "每份合約都只綁定你的帳號，其他會員無法查看、搜尋或下載。",
  "原始檔案不提供公開網址，必須登入並驗證為本人才能開啟。",
  "密碼以 bcrypt 雜湊加密儲存；登入狀態使用 HttpOnly cookie，網頁程式無法讀取。",
];

function Privacy() {
  return (
    <section className="border-b border-rule">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-8 lg:py-28">
        <div className="bg-ruled relative border border-rule bg-sheet px-6 py-10 sm:px-14 sm:py-14">
          {/* 左側紅色邊線，像筆記紙 */}
          <span aria-hidden className="absolute top-0 bottom-0 left-4 w-px bg-redpen/50 sm:left-9" />
          <div className="flex flex-col gap-8 pl-4 sm:pl-6">
            <SectionHeading chapter="第四章　保密" title="第七條　你的合約，只有你看得到。" />
            <ol className="flex flex-col gap-4 font-serif text-lg leading-8 text-ink">
              {PRIVACY.map((text, i) => (
                <li key={i} className="flex gap-3">
                  <span className="shrink-0 font-semibold">（{CHINESE_NUMERALS[i]}）</span>
                  <span>{text}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 附註（FAQ） ───────────────────────── */

const FAQ = [
  { q: "支援哪些檔案格式？", a: "PDF、Word（.docx）與純文字（.txt），單一檔案 4MB 以內。" },
  { q: "審查需要多久？", a: "多數合約在 30 到 60 秒內完成，條文越多時間越長。" },
  { q: "AI 的結果可以取代律師嗎？", a: "不行。AI 能幫你快速找出值得注意的地方，但重大合約仍建議諮詢專業律師。" },
  { q: "審查過的合約會保存嗎？", a: "會。每次審查都會保存在「我的合約」中，隨時可以回來查看報告與原始檔案。" },
];

function Footnotes() {
  return (
    <section className="border-b border-rule">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:py-28">
        <SectionHeading chapter="附註" title="常見問題" />
        <dl className="flex flex-col divide-y divide-rule border-y border-rule font-serif">
          {FAQ.map((item, i) => (
            <div key={item.q} className="grid gap-2 py-6 sm:grid-cols-[2rem_1fr]">
              <span className="font-mono text-sm text-redpen">{i + 1}.</span>
              <div>
                <dt className="text-lg font-semibold text-ink">{item.q}</dt>
                <dd className="mt-2 leading-7 text-ink-muted">{item.a}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ───────────────────────── 結尾：簽名欄 ───────────────────────── */

function SignOff() {
  return (
    <section>
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-10 px-4 py-24 text-center sm:px-8 lg:py-32">
        <Eyebrow>立書為憑</Eyebrow>
        <h2 className="font-serif text-3xl leading-snug font-black text-ink sm:text-5xl">
          下一份合約，
          <br />
          先審再簽。
        </h2>
        <div className="flex w-full max-w-md flex-col items-center gap-3">
          <div className="flex w-full items-end gap-3">
            <span className="pb-2 font-serif text-2xl text-redpen" aria-hidden>
              ✕
            </span>
            <div className="flex flex-1 justify-center border-b-2 border-ink pb-3">
              <PrimaryLink href={SIGNUP_HREF}>免費開始</PrimaryLink>
            </div>
          </div>
          <span className="font-serif text-xs tracking-[0.3em] text-ink-muted">簽署人</span>
        </div>
        <p className="max-w-md font-serif text-xs leading-6 text-ink-muted">
          本服務提供之審查結果由 AI 產生，僅供參考，不構成法律意見。
        </p>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <main className="flex-1 text-ink">
      <Hero />
      <HowItWorks />
      <ReportContents />
      <TrackChanges />
      <Privacy />
      <Footnotes />
      <SignOff />
    </main>
  );
}
