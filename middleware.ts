import { NextResponse, type NextRequest } from "next/server";
import { ROLE_COOKIE, parseRole } from "@/lib/role";

/** Employee pages that exist. Anything else under /employee falls back to the dashboard. */
const EMPLOYEE_ROUTES = [
  "/employee/dashboard",
  "/employee/attendance",
  "/employee/team",
  "/employee/leave",
  "/employee/requests",
  "/employee/payroll",
  "/employee/documents",
  "/employee/announcements",
  "/employee/profile",
];

/** Payroll settings pages that used to be /settings/<slug> placeholders. */
const LEGACY_PAYROLL_SETTINGS = [
  "pay-schedule",
  "statutory-components",
  "salary-components",
  "run-controls",
  "claims-and-declarations",
  "bank-file-templates",
];

/**
 * Role-based routing (mock): employees only see /employee/*, admins never do.
 * Missing cookie = admin, so the existing admin app behaves exactly as before.
 * Redirects live here (not in pages) so they are real 307s even with the global loading bar.
 */
export function middleware(request: NextRequest) {
  const role = parseRole(request.cookies.get(ROLE_COOKIE)?.value);
  const pathname = request.nextUrl.pathname.replace(/\/+$/, "") || "/";
  const inEmployeeArea = pathname === "/employee" || pathname.startsWith("/employee/");
  const redirect = (to: string) => NextResponse.redirect(new URL(to, request.url));

  // The role-switch prompt must be reachable from either view.
  if (pathname === "/switch-role") return NextResponse.next();

  if (role === "employee") {
    if (!inEmployeeArea) return redirect("/employee/dashboard");
    if (!EMPLOYEE_ROUTES.includes(pathname)) return redirect("/employee/dashboard");
    return NextResponse.next();
  }

  // admin
  // Admin opened an employee URL: explain and offer a one-click switch instead of a silent bounce.
  if (inEmployeeArea) {
    const next = encodeURIComponent(request.nextUrl.pathname + request.nextUrl.search);
    return redirect(`/switch-role?to=employee&next=${next}`);
  }
  if (pathname === "/") return redirect("/settings");
  if (pathname === "/settings/organisation") return redirect("/settings/organisation/profile");
  if (pathname === "/settings/payroll") return redirect("/settings/payroll/pay-schedule");
  // Earlier placeholder URLs for rows that now have real pages.
  const moved = LEGACY_PAYROLL_SETTINGS.find((slug) => pathname === `/settings/${slug}`);
  if (moved) return redirect(`/settings/payroll/${moved}`);
  return NextResponse.next();
}

export const config = {
  // Every page route; skips Next internals and static files (anything with a file extension).
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
