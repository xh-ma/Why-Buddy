// Server-side helper to call Replicate GPT-5 with blocking 'run'
import Replicate from "replicate";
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
}: GenerateArgs): Promise<{ message: string }> {
    if (!process.env.REPLICATE_API_TOKEN) {
        throw new Error("Missing REPLICATE_API_TOKEN");
    }

    const prompt = createContextualPrompt(personality, userMessage, activeBots, chatHistory);
    const cfg: ReplicateConfig = getReplicateConfigForPersonality(personality.id);

    const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN });

    // Blocking call: waits for the model to finish and returns the output
    const output = await replicate.run("openai/gpt-5", {
        input: {
            prompt,
            temperature: cfg.temperature,
            max_tokens: cfg.max_tokens,
            top_p: cfg.top_p,
        },
    });

    // Normalize possible output shapes to a plain string
    let text = "";
    if (typeof output === "string") text = output;
    else if (Array.isArray(output)) text = output.join("");
    else if (output && typeof (output as any).text === "string") text = (output as any).text;
    else text = JSON.stringify(output ?? {});

    return { message: text.trim() };
}
