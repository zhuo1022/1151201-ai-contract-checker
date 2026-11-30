import { put, del } from "@vercel/blob";
import { connectDB } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/dal";
import { analyzeContract, OPENAI_MODEL } from "@/lib/analyze-contract";
import { ContractReview } from "@/models/ContractReview";
import { fileUrlFor, type ReviewResponse } from "@/lib/review-types";

// AI 審查長合約可能要跑一陣子
export const maxDuration = 60;

// Vercel Function 的請求大小上限是 4.5MB，留一點空間給 multipart 標頭
const MAX_FILE_SIZE = 4 * 1024 * 1024;

const TYPE_BY_EXTENSION: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  txt: "text/plain",
};
const ALLOWED_TYPES = new Set(Object.values(TYPE_BY_EXTENSION));

// 部分瀏覽器／系統不會帶 MIME type，改用副檔名判斷
function resolveMimeType(file: File) {
  if (ALLOWED_TYPES.has(file.type)) return file.type;
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return TYPE_BY_EXTENSION[ext] ?? null;
}

function errorResponse(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  // 每個 API 都要自己驗證登入，不能只靠 proxy
  const user = await getCurrentUser();
  if (!user) {
    return errorResponse("請先登入", 401);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return errorResponse("請以 multipart/form-data 上傳檔案", 400);
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return errorResponse("請選擇要上傳的合約檔案", 400);
  }
  const mimeType = resolveMimeType(file);
  if (!mimeType) {
    return errorResponse("只支援 PDF、Word（.docx）或純文字（.txt）檔案", 400);
  }
  if (file.size > MAX_FILE_SIZE) {
    return errorResponse("檔案不可超過 4MB", 400);
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  // 上傳 Blob 和 AI 分析互不相依，同時進行
  const [blobResult, analysisResult] = await Promise.allSettled([
    put(`contracts/${user.id}/${file.name}`, buffer, {
      access: "public",
      addRandomSuffix: true,
      contentType: mimeType,
    }),
    analyzeContract(file.name, mimeType, buffer),
  ]);

  if (blobResult.status === "rejected" || analysisResult.status === "rejected") {
    // 其中一步失敗就不存資料庫；若檔案已上傳，刪掉避免留下孤兒檔案
    if (blobResult.status === "fulfilled") {
      await del(blobResult.value.url).catch(() => {});
    }
    const reason =
      blobResult.status === "rejected" ? blobResult.reason : (analysisResult as PromiseRejectedResult).reason;
    console.error("合約審查失敗：", reason);
    const step = blobResult.status === "rejected" ? "檔案上傳" : "AI 審查";
    return errorResponse(`${step}失敗：${reason instanceof Error ? reason.message : "未知錯誤"}`, 502);
  }

  const blob = blobResult.value;
  const analysis = analysisResult.value;

  try {
    await connectDB();
    const doc = await ContractReview.create({
      userId: user.id,
      fileName: file.name,
      fileSize: file.size,
      mimeType,
      blobUrl: blob.url,
      blobPathname: blob.pathname,
      model: OPENAI_MODEL,
      analysis,
    });

    const body: ReviewResponse = {
      id: doc._id.toString(),
      fileName: doc.fileName,
      fileUrl: fileUrlFor(doc._id.toString()),
      model: doc.model,
      analysis,
      createdAt: doc.createdAt.toISOString(),
    };
    return Response.json(body, { status: 201 });
  } catch (error) {
    console.error("儲存到 MongoDB 失敗：", error);
    return errorResponse("審查完成，但儲存結果到資料庫失敗", 500);
  }
}
