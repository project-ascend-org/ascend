import { afterAll, beforeAll, describe, expect, it } from "vitest";
import en from "@/messages/en.json";
import file from "./themes.json";
import {
  defaultTheme,
  resolveTheme,
  themes,
  themesSchema,
  type ColorName,
} from "./themes";

// WCAG relative luminance of a #rrggbb color.
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

// Text colors and the backgrounds they're shown on.
const textPairs: [ColorName, ColorName][] = [
  ["foreground", "background"],
  ["card-foreground", "card"],
  ["popover-foreground", "popover"],
  ["primary-foreground", "primary"],
  ["secondary-foreground", "secondary"],
  ["accent-foreground", "accent"],
  ["muted-foreground", "muted"],
  ["muted-foreground", "background"],
  ["muted-foreground", "card"],
  ["primary", "background"],
  ["primary", "card"],
  ["destructive", "background"],
  ["destructive", "card"],
];

describe("themes.json", () => {
  it("is valid, with a default open to every role", () => {
    expect(themesSchema.safeParse(file).error).toBeUndefined();
  });

  it("names every theme in the message files", () => {
    for (const id of Object.keys(themes)) {
      expect(en.Themes, id).toHaveProperty(id);
    }
  });

  it("keeps text readable in every theme (WCAG AA)", () => {
    for (const [id, { colors }] of Object.entries(themes)) {
      for (const [text, background] of textPairs) {
        expect(
          contrast(colors[text], colors[background]),
          `${id}: ${text} on ${background}`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

describe("resolveTheme", () => {
  const studentOnly = "test-student-only";
  beforeAll(() => {
    themes[studentOnly] = { ...themes[defaultTheme], roles: ["student"] };
  });
  afterAll(() => {
    delete themes[studentOnly];
  });

  it("uses a saved theme only when the user's role may use it", () => {
    expect(resolveTheme("dark", "teacher")).toBe("dark");
    expect(resolveTheme(studentOnly, "student")).toBe(studentOnly);
    expect(resolveTheme(studentOnly, "teacher")).toBe(defaultTheme);
    expect(resolveTheme("missing", "student")).toBe(defaultTheme);
    expect(resolveTheme(null, "student")).toBe(defaultTheme);
  });

  it("uses the default when signed out", () => {
    expect(resolveTheme("dark", null)).toBe(defaultTheme);
  });
});
