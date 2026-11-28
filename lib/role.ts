/**
 * Mock role mechanism. There is no real auth yet, so the "logged-in" role is a
 * cookie that the middleware and the role switches read/write.
 * TODO: replace with the real session/role from the auth provider.
 */
export type Role = "admin" | "employee";

export const ROLE_COOKIE = "hrms_role";

/** Anything other than "employee" is treated as admin, so existing behaviour is the default. */
export function parseRole(value: string | undefined | null): Role {
  return value === "employee" ? "employee" : "admin";
}

/** Only same-site absolute paths are allowed as a post-switch destination. */
export function safeNextPath(next: string | null | undefined): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return null;
  return next;
}

/**
 * Browser only: store the role and do a full navigation so the middleware re-runs.
 * Goes to `to` when given, otherwise to the role's home page.
 */
export function switchRole(role: Role, to?: string | null) {
  document.cookie = `${ROLE_COOKIE}=${role}; path=/; max-age=31536000; samesite=lax`;
  window.location.assign(safeNextPath(to) ?? (role === "employee" ? "/employee/dashboard" : "/"));
}
