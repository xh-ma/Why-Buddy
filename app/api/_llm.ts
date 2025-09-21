import Replicate from "replicate";

export const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN!,
});

export const MODEL =  "meta/meta-llama-3-8b-instruct"; // process.env.REPLICATE_MODEL ||

export async function runModel(prompt: string): Promise<string> {
  const out = await replicate.run(MODEL, { input: { prompt } });
  return Array.isArray(out) ? out.join("") : String(out);
}
