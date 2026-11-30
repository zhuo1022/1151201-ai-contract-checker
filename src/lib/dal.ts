// Data Access Layer：所有「目前是誰」的判斷都集中在這裡
import "server-only";
import { cache } from "react";
import { isValidObjectId } from "mongoose";
import { connectDB } from "./mongodb";
import { getSession } from "./session";
import { User } from "@/models/User";

export type CurrentUser = { id: string; email: string };

/** 取得目前登入的會員；未登入或會員已不存在時回傳 null。同一個請求內只查一次 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await getSession();
  if (!session || !isValidObjectId(session.userId)) return null;

  await connectDB();
  const user = await User.findById(session.userId).lean();
  if (!user) return null;

  return { id: user._id.toString(), email: user.email };
});
