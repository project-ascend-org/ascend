import { redirect } from "next/navigation";
import { homePath, signInPath } from "@/lib/auth/routes";
import { getSessionUser } from "@/lib/auth/session";

// Reads the session, so the page waits for the request.
export const instant = false;

// The proxy normally redirects first. This covers any request it skips.
export default async function Home() {
  const user = await getSessionUser();
  redirect(user ? homePath(user.role) : signInPath);
}
