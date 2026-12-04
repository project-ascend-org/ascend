import { colorNames, defaultTheme, themes, type FontName } from "./themes";

function fontStack(font: FontName) {
  return `var(--font-${font}), var(--font-khmer), sans-serif`;
}

// One rule per theme, for the data-theme attribute on <html>. The default
// theme also applies when no theme is set.
export function themeCss() {
  return Object.entries(themes)
    .sort(([a], [b]) => Number(b === defaultTheme) - Number(a === defaultTheme))
    .map(([id, theme]) => {
      const selector =
        id === defaultTheme
          ? `:root, [data-theme="${id}"]`
          : `[data-theme="${id}"]`;
      const declarations = [
        `color-scheme: ${theme.dark ? "dark" : "light"}`,
        ...colorNames.map((name) => `--${name}: ${theme.colors[name]}`),
        `--radius: ${theme.radius}`,
        `--theme-font-heading: ${fontStack(theme.fonts.heading)}`,
        `--theme-font-body: ${fontStack(theme.fonts.body)}`,
      ];
      return `${selector} { ${declarations.join("; ")} }`;
    })
    .join("\n");
}
