import type { Metadata } from "next";
import ContractUploader from "@/components/ContractUploader";
import { PageHeading } from "@/components/ui";

export const metadata: Metadata = { title: "審查合約｜AI 合約審查器" };

// 登入檢查由 proxy.ts 負責導向，上傳 API 也會再驗證一次
export default function ReviewPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-12 sm:px-8 sm:py-16">
      <PageHeading eyebrow="新增審查・New Review" title="審查合約">
        上傳合約，AI 會逐條找出風險條款，並附上具體的修改建議。
      </PageHeading>
      <ContractUploader />
    </main>
  );
}
