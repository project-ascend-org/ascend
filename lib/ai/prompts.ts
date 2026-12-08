// Fills a prompt's {{placeholders}}. Prompts live in prompts/, one file per
// prompt, and code never contains prompt text.
export function fillPrompt(template: string, values: Record<string, string>) {
  return template.replace(/\{\{(\w+)\}\}/g, (_placeholder, name: string) => {
    if (!(name in values)) throw new Error(`Missing prompt value: ${name}`);
    return values[name];
  });
}
