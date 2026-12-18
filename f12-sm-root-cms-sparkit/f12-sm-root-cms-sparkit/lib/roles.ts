export type EffectiveRole =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "TEACHER"
  | "PARENT"
  | "GUEST";

function normalizeRoles(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((r) => String(r).trim().toUpperCase()).filter(Boolean);
  }
  if (typeof raw === "string") {
    return raw
      .split(",")
      .map((r) => r.trim().toUpperCase())
      .filter(Boolean);
  }
  return [];
}

/**
 * Resolves the canonical effective role from NextAuth session.
 * Distinctly separates SUPER_ADMIN, ADMIN, TEACHER, and PARENT (Guardian).
 */
export function getEffectiveRole(session: any): EffectiveRole {
  if (!session) return "GUEST";

  const userRoles = normalizeRoles(session.roles);
  const orgRoles = normalizeRoles(session.teacher);

  if (userRoles.includes("SUPER_ADMIN") || orgRoles.includes("SUPER_ADMIN")) {
    return "SUPER_ADMIN";
  }
  if (
    userRoles.includes("ADMIN") ||
    orgRoles.includes("ADMIN") ||
    orgRoles.includes("STAFF")
  ) {
    return "ADMIN";
  }
  if (orgRoles.includes("TEACHER") || userRoles.includes("TEACHER")) {
    return "TEACHER";
  }
  if (orgRoles.includes("PARENT") || userRoles.includes("PARENT")) {
    return "PARENT";
  }
  return "GUEST";
}

export function isRouteAllowedForRole(
  pathname: string,
  role: EffectiveRole
): boolean {
  if (!pathname) return true;
  if (pathname === "/auth/login" || pathname.startsWith("/school/login")) {
    return true;
  }
  if (role === "SUPER_ADMIN") {
    return true;
  }
  if (role === "ADMIN") {
    return (
      pathname !== "/school" &&
      pathname !== "/role-management" &&
      pathname !== "/system-updates"
    );
  }
  if (role === "TEACHER") {
    return (
      pathname === "/" ||
      pathname === "/division" ||
      pathname.startsWith("/division/") ||
      pathname === "/library" ||
      pathname === "/profile"
    );
  }
  if (role === "PARENT") {
    return pathname === "/";
  }
  return false;
}
