// 品牌標誌：紅筆蓋章框 + 打勾，用 currentColor 跟著文字顏色走
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden className={className}>
      {/* 章框：雙線，像印章 */}
      <rect x="1.75" y="1.75" width="28.5" height="28.5" rx="3" stroke="currentColor" strokeWidth="2.5" />
      <rect x="5" y="5" width="22" height="22" rx="1.5" stroke="currentColor" strokeWidth="0.75" opacity="0.45" />
      {/* 勾：收筆略往右上甩出，像手寫 */}
      <path d="M9.5 16.6 13.9 21 23.2 10.6" stroke="currentColor" strokeWidth="3.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
