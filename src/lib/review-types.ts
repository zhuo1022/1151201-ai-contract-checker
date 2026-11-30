// 前後端共用的 AI 審查結果型別

export type Severity = "low" | "medium" | "high";

export type ContractAnalysis = {
  contractType: string;
  summary: string;
  parties: string[];
  overallRisk: Severity;
  keyTerms: { title: string; content: string }[];
  risks: {
    clause: string;
    issue: string;
    severity: Severity;
    suggestion: string;
  }[];
  missingClauses: string[];
  recommendation: string;
};

export type ReviewResponse = {
  id: string;
  fileName: string;
  /** 經過權限檢查的檔案網址（不直接給前端 Blob 原始網址） */
  fileUrl: string;
  model: string;
  analysis: ContractAnalysis;
  createdAt: string;
};

export function fileUrlFor(reviewId: string) {
  return `/api/reviews/${reviewId}/file`;
}
