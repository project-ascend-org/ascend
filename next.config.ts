import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  // Stop `next dev` from writing its own block into AGENTS.md.
  agentRules: false,
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    serverActions: {
      // Curriculum imports can hold a whole subject's lessons.
      bodySizeLimit: "10mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
      // `import text from "./file.txt?raw"` gives the file's text, as in
      // Vitest. Used for AI prompts and the curriculum template.
      "*.txt": { condition: { query: "?raw" }, type: "text" },
      "*.csv": { condition: { query: "?raw" }, type: "text" },
    },
  },
};

const withNextIntl = createNextIntlPlugin("./lib/i18n/request.ts");

export default withNextIntl(nextConfig);
