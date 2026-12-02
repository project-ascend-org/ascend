import { z } from "zod";

// Users have no email of their own, so each username maps to a placeholder
// address on a domain that can never receive mail.
const placeholderEmailDomain = "invalid.projectascend.org";

// Lowercase letters and numbers, optionally joined by single dots, dashes or
// underscores, so the placeholder email is always valid.
export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(32)
  .regex(/^[a-z0-9]+(?:[._-][a-z0-9]+)*$/);

// English letters, numbers and symbols, without spaces.
export const passwordSchema = z
  .string()
  .min(1)
  .max(72)
  .regex(/^[\x21-\x7e]+$/);

// Passwords the admin sets. Supabase Auth on dev and live needs at least 6
// characters.
export const newPasswordSchema = passwordSchema.min(6);

export const credentialsSchema = z.object({
  username: usernameSchema,
  password: passwordSchema,
});

export function usernameToEmail(username: string) {
  return `${username}@${placeholderEmailDomain}`;
}
