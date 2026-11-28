import { NextResponse, type NextRequest } from "next/server";
import { ROLE_COOKIE, parseRole } from "@/lib/role";

/**
 * Role-based routing (mock): employees only see /employee/*, admins never do.
 * Missing cookie = admin, so the existing admin app behaves exactly as before.
 */
export function middleware(request: NextRequest) {
  const role = parseRole(request.cookies.get(ROLE_COOKIE)?.value);
  const { pathname } = request.nextUrl;
  const inEmployeeArea = pathname === "/employee" || pathname.startsWith("/employee/");

  if (role === "employee" && !inEmployeeArea) {
    return NextResponse.redirect(new URL("/employee/dashboard", request.url));
  }
  if (role === "admin" && inEmployeeArea) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/settings/:path*", "/payroll/:path*", "/employee/:path*"],
};
