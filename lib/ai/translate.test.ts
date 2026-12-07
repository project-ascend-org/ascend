import { MockLanguageModelV4 } from "ai/test";
import { describe, expect, it } from "vitest";
import { translateItems } from "./translate";

// A mock model that replies with the given JSON and remembers its prompts.
function replying(reply: unknown) {
  return new MockLanguageModelV4({
    doGenerate: async () => ({
      content: [{ type: "text", text: JSON.stringify(reply) }],
      finishReason: { unified: "stop", raw: undefined },
      usage: {
        inputTokens: {
          total: 10,
          noCache: 10,
          cacheRead: undefined,
          cacheWrite: undefined,
        },
        outputTokens: { total: 10, text: 10, reasoning: undefined },
      },
      warnings: [],
    }),
  });
}

function sentPrompt(model: MockLanguageModelV4) {
  return JSON.stringify(model.doGenerateCalls.map(({ prompt }) => prompt));
}

const context = "Grade 7 Wellbeing";

describe("translateItems", () => {
  it("translates every field of a new item", async () => {
    const model = replying({
      lesson: { name: "ដង្ហើម", success_criteria: ["ក", "ខ"] },
    });
    const result = await translateItems({
      model,
      language: "ខ្មែរ",
      context,
      items: [
        {
          key: "lesson",
          source: {
            name: "Breathing basics",
            description: null,
            success_criteria: ["Breathes slowly", "Counts to four"],
          },
          existing: null,
        },
      ],
    });

    expect(result).toEqual({
      lesson: {
        name: "ដង្ហើម",
        description: null,
        success_criteria: ["ក", "ខ"],
      },
    });
    expect(sentPrompt(model)).toContain("Breathing basics");
  });

  it("sends only changed fields and keeps hand edits to the others", async () => {
    const model = replying({ objective: { statement: "សេចក្តីថ្លែងថ្មី" } });
    const result = await translateItems({
      model,
      language: "ខ្មែរ",
      context,
      items: [
        {
          key: "objective",
          source: {
            name: "Breathing basics",
            statement: "A new statement",
            success_criteria: ["Breathes slowly"],
          },
          existing: {
            name: "ឈ្មោះដែលបានកែ",
            statement: "ចាស់",
            success_criteria: ["ដកដង្ហើមយឺតៗ"],
          },
          fields: ["statement"],
        },
      ],
    });

    expect(result.objective).toEqual({
      name: "ឈ្មោះដែលបានកែ",
      statement: "សេចក្តីថ្លែងថ្មី",
      success_criteria: ["ដកដង្ហើមយឺតៗ"],
    });
    expect(sentPrompt(model)).toContain("A new statement");
    expect(sentPrompt(model)).not.toContain("Breathing basics");
  });

  it("rejects a reply whose list has a different length", async () => {
    const model = replying({ objective: { success_criteria: ["មួយ"] } });
    await expect(
      translateItems({
        model,
        language: "ខ្មែរ",
        context,
        items: [
          {
            key: "objective",
            source: { success_criteria: ["One", "Two"] },
            existing: null,
          },
        ],
      }),
    ).rejects.toThrow();
  });
});
