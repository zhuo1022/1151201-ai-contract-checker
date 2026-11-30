import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const severity = { type: String, enum: ["low", "medium", "high"], required: true };

const ContractReviewSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    fileName: { type: String, required: true },
    fileSize: { type: Number, required: true },
    mimeType: { type: String, required: true },
    blobUrl: { type: String, required: true },
    blobPathname: { type: String, required: true },
    model: { type: String, required: true },
    analysis: {
      contractType: { type: String, required: true },
      summary: { type: String, required: true },
      parties: [String],
      overallRisk: severity,
      keyTerms: [{ _id: false, title: String, content: String }],
      risks: [
        {
          _id: false,
          clause: String,
          issue: String,
          severity,
          suggestion: String,
        },
      ],
      missingClauses: [String],
      recommendation: { type: String, required: true },
    },
  },
  { timestamps: true },
);

// 「我的合約」列表依會員 + 時間排序查詢
ContractReviewSchema.index({ userId: 1, createdAt: -1 });

export type ContractReviewDoc = InferSchemaType<typeof ContractReviewSchema>;

// 熱更新時避免 OverwriteModelError
export const ContractReview: Model<ContractReviewDoc> =
  (mongoose.models.ContractReview as Model<ContractReviewDoc>) ??
  mongoose.model<ContractReviewDoc>("ContractReview", ContractReviewSchema);
