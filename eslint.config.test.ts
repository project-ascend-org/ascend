import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const eslint = new ESLint();
const source = 'import { Slot } from "radix-ui";\nexport const s = Slot;\n';

async function uiImportErrors(filePath: string) {
  const [result] = await eslint.lintText(source, { filePath });
  return result.messages.filter((m) => m.ruleId === "no-restricted-imports");
}

describe("UI library import rule", () => {
  it("blocks the UI library outside components/ui", async () => {
    expect(await uiImportErrors("app/page.tsx")).toHaveLength(1);
  });

  it("allows the UI library inside components/ui", async () => {
    expect(await uiImportErrors("components/ui/button.tsx")).toHaveLength(0);
  });
});
