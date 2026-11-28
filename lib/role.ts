/**
 * Mock role mechanism. There is no real auth yet, so the "logged-in" role is a
 * cookie that the middleware and the sidebar's role switch read/write.
 * TODO: replace with the real session/role from the auth provider.
 */
export type Role = "admin" | "employee";

export const ROLE_COOKIE = "hrms_role";

/** Anything other than "employee" is treated as admin, so existing behaviour is the default. */
export function parseRole(value: string | undefined | null): Role {
  return value === "employee" ? "employee" : "admin";
}

/** Browser only: store the role and do a full navigation so the middleware re-runs. */
export function switchRole(role: Role) {
  document.cookie = `${ROLE_COOKIE}=${role}; path=/; max-age=31536000; samesite=lax`;
  window.location.assign(role === "employee" ? "/employee/dashboard" : "/");
}
