// 讀取審查紀錄：一律以目前登入會員過濾，不接受外部傳入 userId
import "server-only";
import { isValidObjectId } from "mongoose";
import { connectDB } from "./mongodb";
import { getCurrentUser } from "./dal";
import { ContractReview } from "@/models/ContractReview";
import { fileUrlFor, type ContractAnalysis, type ReviewResponse, type Severity } from "./review-types";

export type ReviewListItem = {
  id: string;
  fileName: string;
  contractType: string;
  overallRisk: Severity;
  riskCount: number;
  createdAt: string;
};

export async function listMyReviews(): Promise<ReviewListItem[] | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  await connectDB();
  const docs = await ContractReview.find({ userId: user.id })
    .sort({ createdAt: -1 })
    .select("fileName analysis.contractType analysis.overallRisk analysis.risks createdAt")
    .lean();

  return docs.map((d) => {
    const analysis = d.analysis as ContractAnalysis;
    return {
      id: d._id.toString(),
      fileName: d.fileName,
      contractType: analysis.contractType,
      overallRisk: analysis.overallRisk,
      riskCount: analysis.risks.length,
      createdAt: d.createdAt.toISOString(),
    };
  });
}

/** 找不到或不是自己的紀錄都回傳 null（不透露該紀錄是否存在） */
export async function getMyReview(id: string): Promise<ReviewResponse | null> {
  const user = await getCurrentUser();
  if (!user || !isValidObjectId(id)) return null;

  await connectDB();
  const doc = await ContractReview.findOne({ _id: id, userId: user.id }).lean();
  if (!doc) return null;

  return {
    id: doc._id.toString(),
    fileName: doc.fileName,
    fileUrl: fileUrlFor(doc._id.toString()),
    model: doc.model,
    analysis: doc.analysis as ContractAnalysis,
    createdAt: doc.createdAt.toISOString(),
  };
}
