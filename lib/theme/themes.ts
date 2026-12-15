import { z } from "zod";
import { roles, type Role } from "@/lib/auth/routes";
import file from "./themes.json";

// Themes come from themes.json. Each theme's name lives in the message files
// under Themes.<id>.

// Fonts a theme can use. Each is loaded in fonts.ts.
export const fontNames = ["lexend"] as const;

export type FontName = (typeof fontNames)[number];

// The colors every theme sets, as CSS variables of the same name.
export const colorNames = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "destructive",
  "destructive-foreground",
  "success",
  "success-foreground",
  "border",
  "input",
  "ring",
  "highlight",
] as const;

export type ColorName = (typeof colorNames)[number];

// Values are written into a style sheet, so only plain hex colors and rem
// lengths are allowed.
const themeSchema = z.object({
  roles: z.array(z.enum(roles)).min(1),
  dark: z.boolean(),
  fonts: z.object({ heading: z.enum(fontNames), body: z.enum(fontNames) }),
  radius: z.string().regex(/^\d+(\.\d+)?rem$/),
  colors: z.strictObject(
    Object.fromEntries(
      colorNames.map((name) => [name, z.string().regex(/^#[0-9a-f]{6}$/i)]),
    ) as Record<ColorName, z.ZodString>,
  ),
});

export type Theme = z.infer<typeof themeSchema>;

const themesSchema = z
  .object({
    default: z.string(),
    themes: z.record(z.string().regex(/^[a-z][a-z0-9-]*$/), themeSchema),
  })
  .refine(
    ({ default: id, themes }) =>
      roles.every((role) => themes[id]?.roles.includes(role)),
    { message: "The default theme must exist and be open to every role." },
  );

export const { default: defaultTheme, themes } = themesSchema.parse(file);

export function isThemeFor(id: unknown, role: Role): id is string {
  return typeof id === "string" && !!themes[id]?.roles.includes(role);
}

// The themes a role can choose from, in file order.
export function themesFor(role: Role) {
  return Object.keys(themes).filter((id) => isThemeFor(id, role));
}

// The theme to show: the saved one when the user's role may use it,
// otherwise the default. Signed-out pages always use the default.
export function resolveTheme(id: unknown, role: Role | null) {
  return role && isThemeFor(id, role) ? id : defaultTheme;
}
