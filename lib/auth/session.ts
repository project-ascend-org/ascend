import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { homePath, isRole, signInPath, type Role } from "./routes";

// The signed-in user, from their verified token. Null when signed out or
// without a role.
export const getSessionUser = cache(
  async (): Promise<{ id: string; role: Role } | null> => {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const role = data?.claims.user_role;

    return data && isRole(role) ? { id: data.claims.sub, role } : null;
  },
);

// Lets only the given role through. Call it at the top of every page in that
// role's area.
export async function requireRole(role: Role) {
  const user = await getSessionUser();

  if (!user) redirect(signInPath);
  if (user.role !== role) redirect(homePath(user.role));
  return user;
}
