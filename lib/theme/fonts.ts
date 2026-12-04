import { Lexend } from "next/font/google";
import type { FontName } from "./themes";

// Every font a theme can name. Khmer text always uses Noto Sans Khmer, loaded
// in the root layout.
const lexend = Lexend({ variable: "--font-lexend", subsets: ["latin"] });

export const fonts = { lexend } satisfies Record<
  FontName,
  { variable: string; style: { fontFamily: string } }
>;

export const fontVariables = Object.values(fonts)
  .map((font) => font.variable)
  .join(" ");
