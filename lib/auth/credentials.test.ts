import { describe, expect, it } from "vitest";
import { passwordSchema, usernameSchema, usernameToEmail } from "./credentials";

describe("usernames", () => {
  it("are trimmed and lowercased", () => {
    expect(usernameSchema.parse("  Sokha.Chan ")).toBe("sokha.chan");
  });

  it.each(["", "sokha chan", "sokha@school", "សុខា", ".sokha", "so..kha"])(
    "reject %j",
    (username) => {
      expect(usernameSchema.safeParse(username).success).toBe(false);
    },
  );

  it("map to a placeholder email", () => {
    expect(usernameToEmail("sokha.chan")).toBe(
      "sokha.chan@invalid.projectascend.org",
    );
  });
});

describe("passwords", () => {
  it("allow English letters, numbers and symbols", () => {
    expect(passwordSchema.safeParse("Abc123!@#").success).toBe(true);
  });

  it.each(["", "has space", "ពាក្យ"])("reject %j", (password) => {
    expect(passwordSchema.safeParse(password).success).toBe(false);
  });
});
