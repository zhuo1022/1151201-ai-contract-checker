import OpenAI from "openai";
import mammoth from "mammoth";
import type { ResponseInputContent } from "openai/resources/responses/responses";
import type { ContractAnalysis } from "./review-types";

export const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-5-mini";

let client: OpenAI | null = null;
function getClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("缺少環境變數 OPENAI_API_KEY");
  }
  client ??= new OpenAI();
  return client;
}

const SYSTEM_PROMPT = `你是一位資深的合約審查律師。請仔細閱讀使用者提供的合約，找出對簽約方不利或有風險的條款，並提出具體修改建議。
規則：
- 一律使用繁體中文回答。
- risks 中的 clause 請盡量引用合約原文或條號。
- severity / overallRisk 只能是 low、medium、high。
- 若文件看起來不是合約，contractType 填「非合約文件」，並在 summary 說明。`;

const severityEnum = { type: "string", enum: ["low", "medium", "high"] };

// Structured Outputs 的 JSON Schema（strict 模式要求所有欄位必填、不得有額外欄位）
const ANALYSIS_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "contractType",
    "summary",
    "parties",
    "overallRisk",
    "keyTerms",
    "risks",
    "missingClauses",
    "recommendation",
  ],
  properties: {
    contractType: { type: "string", description: "合約類型，例如租賃合約、勞動契約" },
    summary: { type: "string", description: "合約重點摘要，約 100-200 字" },
    parties: { type: "array", items: { type: "string" }, description: "簽約各方" },
    overallRisk: severityEnum,
    keyTerms: {
      type: "array",
      description: "重要條款，例如金額、期限、付款、解約條件",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "content"],
        properties: {
          title: { type: "string" },
          content: { type: "string" },
        },
      },
    },
    risks: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["clause", "issue", "severity", "suggestion"],
        properties: {
          clause: { type: "string", description: "有風險的條款原文或條號" },
          issue: { type: "string", description: "風險說明" },
          severity: severityEnum,
          suggestion: { type: "string", description: "具體修改建議" },
        },
      },
    },
    missingClauses: {
      type: "array",
      items: { type: "string" },
      description: "建議補充但合約中缺少的條款",
    },
    recommendation: { type: "string", description: "整體建議：是否適合簽署、簽署前該做什麼" },
  },
} as const;

/** 依檔案類型把合約轉成 OpenAI 可讀的輸入：PDF 直接送檔案，DOCX / TXT 先抽出文字 */
async function toInputContent(
  fileName: string,
  mimeType: string,
  buffer: Buffer,
): Promise<ResponseInputContent> {
  if (mimeType === "application/pdf") {
    return {
      type: "input_file",
      filename: fileName,
      file_data: `data:application/pdf;base64,${buffer.toString("base64")}`,
    };
  }

  const text =
    mimeType === "text/plain"
      ? buffer.toString("utf-8")
      : (await mammoth.extractRawText({ buffer })).value;

  if (!text.trim()) {
    throw new Error("無法從檔案中讀取到文字內容");
  }

  return { type: "input_text", text: `以下是合約全文：\n\n${text}` };
}

export async function analyzeContract(
  fileName: string,
  mimeType: string,
  buffer: Buffer,
): Promise<ContractAnalysis> {
  const response = await getClient().responses.create({
    model: OPENAI_MODEL,
    instructions: SYSTEM_PROMPT,
    input: [
      {
        role: "user",
        content: [
          await toInputContent(fileName, mimeType, buffer),
          { type: "input_text", text: "請審查這份合約。" },
        ],
      },
    ],
    text: {
      format: {
        type: "json_schema",
        name: "contract_analysis",
        strict: true,
        schema: ANALYSIS_SCHEMA,
      },
    },
  });

  if (!response.output_text) {
    throw new Error("AI 沒有回傳結果");
  }

  return JSON.parse(response.output_text) as ContractAnalysis;
}
