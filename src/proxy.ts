import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session-token";

// 樂觀檢查：只驗證 cookie 簽章來決定導向，真正的權限檢查在頁面資料層和 API 裡
const PUBLIC_PAGES = ["/"]; // landing page 誰都能看
const AUTH_PAGES = ["/login", "/signup"];

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (PUBLIC_PAGES.includes(pathname)) return NextResponse.next();

  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  const isAuthPage = AUTH_PAGES.includes(pathname);

  if (!session && !isAuthPage) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }

  if (session && isAuthPage) {
    return NextResponse.redirect(new URL("/review", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // 只處理頁面；API 自己回 401，靜態檔案不經過
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
