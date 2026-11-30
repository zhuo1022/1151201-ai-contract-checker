import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/dal";
import { ContractReview } from "@/models/ContractReview";

// 確認是本人的合約才轉送 Blob 檔案，前端永遠拿不到 Blob 原始網址
export async function GET(_req: Request, ctx: RouteContext<"/api/reviews/[id]/file">) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "請先登入" }, { status: 401 });
  }

  const { id } = await ctx.params;
  if (!isValidObjectId(id)) {
    return Response.json({ error: "找不到檔案" }, { status: 404 });
  }

  await connectDB();
  const review = await ContractReview.findOne({ _id: id, userId: user.id })
    .select("blobUrl fileName mimeType")
    .lean();
  if (!review) {
    return Response.json({ error: "找不到檔案" }, { status: 404 });
  }

  const blobRes = await fetch(review.blobUrl);
  if (!blobRes.ok || !blobRes.body) {
    return Response.json({ error: "讀取檔案失敗" }, { status: 502 });
  }

  return new Response(blobRes.body, {
    headers: {
      "Content-Type": review.mimeType,
      // inline：瀏覽器能開的（PDF、TXT）直接開，其他會下載
      "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(review.fileName)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
