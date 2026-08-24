import { NextResponse } from "next/server";

/*
 * Reserved network seam — intentionally empty at launch (mock DAL = no backend
 * traffic). The same-origin backend proxy rules and WorkOS session checks land
 * here when the HTTP data-source implementation arrives. See design/README.md
 * and design/DATA-LAYER.md §Later.
 */
export function proxy() {
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|svg|jpg|jpeg|gif|webp|ico)$).*)"],
};
