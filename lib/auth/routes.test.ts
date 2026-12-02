import { describe, expect, it } from "vitest";
import { redirectFor, roles } from "./routes";

describe("redirectFor", () => {
  it("sends signed-out users from every area and the home page to sign-in", () => {
    for (const path of ["/", "/student", "/teacher/lessons", "/admin"]) {
      expect(redirectFor(path, null)).toBe("/sign-in");
    }
    expect(redirectFor("/sign-in", null)).toBeNull();
  });

  it.each(roles)("lets a %s into only their own area", (role) => {
    for (const area of roles) {
      expect(redirectFor(`/${area}`, role)).toBe(
        area === role ? null : `/${role}`,
      );
      expect(redirectFor(`/${area}/anything`, role)).toBe(
        area === role ? null : `/${role}`,
      );
    }
  });

  it("sends signed-in users from the home page and sign-in to their area", () => {
    expect(redirectFor("/", "teacher")).toBe("/teacher");
    expect(redirectFor("/sign-in", "student")).toBe("/student");
  });

  it("does not treat paths that only start with a role name as that area", () => {
    expect(redirectFor("/students", "teacher")).toBeNull();
  });
});
