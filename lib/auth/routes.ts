export const roles = ["student", "teacher", "admin"] as const;

export type Role = (typeof roles)[number];

export function isRole(value: unknown): value is Role {
  return roles.includes(value as Role);
}

export const signInPath = "/sign-in";

// Each role's area lives under its own path, e.g. /student.
export function homePath(role: Role) {
  return `/${role}`;
}

function areaOf(pathname: string): Role | undefined {
  return roles.find(
    (role) => pathname === `/${role}` || pathname.startsWith(`/${role}/`),
  );
}

// Where a request should be sent instead, or null to let it through. A user
// without a role (signed out, or signed in without a profile) counts as
// signed out.
export function redirectFor(pathname: string, role: Role | null) {
  const area = areaOf(pathname);

  if (!role) return area || pathname === "/" ? signInPath : null;
  if (pathname === "/" || pathname === signInPath) return homePath(role);
  if (area && area !== role) return homePath(role);
  return null;
}
