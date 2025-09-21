// Server-side helper to call Replicate's OpenAI GPT-5 model
// Note: Ensure REPLICATE_API_TOKEN is set in your environment when enabling this in production.

import type { BotPersonality } from "../personalities";
import { createContextualPrompt } from "../personalities";
import { getReplicateConfigForPersonality, type ReplicateConfig } from "../replicate-config";

type GenerateArgs = {
  personality: BotPersonality;
  userMessage: string;
  activeBots: string[];
  chatHistory?: Array<{ botId: string; message: string }>;
};

export async function generateBotReply({
  personality,
  userMessage,
  activeBots,
  chatHistory = [],
}: GenerateArgs): Promise<{ message: string }>{
  const prompt = createContextualPrompt(personality, userMessage, activeBots, chatHistory);
  const config: ReplicateConfig = getReplicateConfigForPersonality(personality.id);

  // Using fetch per Replicate HTTP API docs
  const res = await fetch("https://api.replicate.com/v1/predictions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Token ${process.env.REPLICATE_API_TOKEN || ""}`,
    },
    body: JSON.stringify({
      version: config.model, // model identifier e.g., "openai/gpt-5"
      input: {
        prompt,
        temperature: config.temperature,
        max_tokens: config.max_tokens,
        top_p: config.top_p,
      },
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Replicate request failed: ${res.status} ${text}`);
  }

  const prediction = await res.json();

  // Some Replicate models stream tokens or return arrays; normalize to string where possible
  // For OpenAI-compatible models, outputs may be under prediction.output or prediction.output[0]
  const output = prediction?.output;
  let message = "";
  if (typeof output === "string") message = output;
  else if (Array.isArray(output)) message = output.join("");
  else if (output && typeof output.text === "string") message = output.text;
  else message = JSON.stringify(output ?? {});

  return { message };
}
