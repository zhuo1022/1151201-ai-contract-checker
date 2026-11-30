"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { createSession, deleteSession } from "@/lib/session";
import { User } from "@/models/User";

export type AuthFormState =
  | {
      error?: string;
      fieldErrors?: { email?: string; password?: string; confirmPassword?: string };
      email?: string;
    }
  | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BCRYPT_ROUNDS = 12;
// 帳號不存在時也做一次 bcrypt 比對，讓回應時間一致，避免被用來探測哪些 email 已註冊
const DUMMY_HASH = "$2b$12$odjsl54mMi2fnDc.54Tp.eE.dUskzxJkmD5VXpbnz/wARYSxTyQoC";

function readForm(formData: FormData) {
  return {
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    password: String(formData.get("password") ?? ""),
    next: String(formData.get("next") ?? ""),
  };
}

/** 只允許站內路徑，避免 open redirect */
function safeNext(next: string) {
  return next.startsWith("/") && !next.startsWith("//") ? next : "/review";
}

export async function signup(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const { email, password, next } = readForm(formData);
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  const fieldErrors: NonNullable<AuthFormState>["fieldErrors"] = {};
  if (!EMAIL_RE.test(email)) fieldErrors.email = "請輸入有效的 Email";
  if (password.length < 8) fieldErrors.password = "密碼至少 8 個字元";
  else if (password.length > 72) fieldErrors.password = "密碼最多 72 個字元";
  if (password !== confirmPassword) fieldErrors.confirmPassword = "兩次輸入的密碼不一致";
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors, email };

  await connectDB();
  if (await User.exists({ email })) {
    return { fieldErrors: { email: "這個 Email 已經註冊過了" }, email };
  }

  let userId: string;
  try {
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await User.create({ email, passwordHash });
    userId = user._id.toString();
  } catch (error) {
    // 同時送出兩次時可能撞到 unique index
    if ((error as { code?: number }).code === 11000) {
      return { fieldErrors: { email: "這個 Email 已經註冊過了" }, email };
    }
    console.error("註冊失敗：", error);
    return { error: "註冊失敗，請稍後再試", email };
  }

  await createSession(userId);
  redirect(safeNext(next));
}

export async function login(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const { email, password, next } = readForm(formData);
  if (!email || !password) {
    return { error: "請輸入 Email 和密碼", email };
  }

  await connectDB();
  const user = await User.findOne({ email }).select("+passwordHash");
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) {
    return { error: "Email 或密碼錯誤", email };
  }

  await createSession(user._id.toString());
  redirect(safeNext(next));
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}
