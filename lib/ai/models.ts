import "server-only";
import { google } from "@ai-sdk/google";

// The models Ascend uses. Names come from env so they can change without a
// code change. The Google key is read from GOOGLE_GENERATIVE_AI_API_KEY.

export function translationModel() {
  const name = process.env.TRANSLATION_MODEL;
  if (!name) throw new Error("TRANSLATION_MODEL is not set.");
  return google(name);
}
