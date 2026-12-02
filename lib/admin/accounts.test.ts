import { describe, expect, it } from "vitest";
import { classesFitRole } from "./accounts";

describe("class rule", () => {
  it("gives a student exactly one class and a teacher any number", () => {
    expect(classesFitRole("student", ["a"])).toBe(true);
    expect(classesFitRole("student", [])).toBe(false);
    expect(classesFitRole("student", ["a", "b"])).toBe(false);
    expect(classesFitRole("teacher", [])).toBe(true);
    expect(classesFitRole("teacher", ["a", "b"])).toBe(true);
  });
});
