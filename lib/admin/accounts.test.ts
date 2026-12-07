import { describe, expect, it } from "vitest";
import { accountSchema, classesFitRole } from "./accounts";

describe("class rule", () => {
  it("gives a student exactly one class and a teacher any number", () => {
    expect(classesFitRole("student", ["a"])).toBe(true);
    expect(classesFitRole("student", [])).toBe(false);
    expect(classesFitRole("student", ["a", "b"])).toBe(false);
    expect(classesFitRole("teacher", [])).toBe(true);
    expect(classesFitRole("teacher", ["a", "b"])).toBe(true);
  });
});

describe("account update", () => {
  const account = {
    username: "sokha.chan",
    fullName: "Sokha Chan",
    role: "teacher",
    languageId: "km",
    classIds: [],
    examplePreferences: "",
    deliveryPreferences: "",
  };

  it("only saves a theme the account's role can use", () => {
    expect(accountSchema.safeParse({ ...account, theme: "dark" }).success).toBe(
      true,
    );
    const missing = accountSchema.safeParse({ ...account, theme: "missing" });
    expect(missing.error?.issues[0].path).toEqual(["theme"]);
  });
});
