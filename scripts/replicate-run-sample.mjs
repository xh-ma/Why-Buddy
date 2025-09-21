import Replicate from "replicate";

const replicate = new Replicate();

const prompt = process.argv[2] || "Tell me how to do the chain rule in calculus.";

const input = {
    top_p: 0.9,
    prompt,
    temperature: 0.7,
    max_tokens: 500,
};

try {
    if (!process.env.REPLICATE_API_TOKEN) {
        console.error("Missing REPLICATE_API_TOKEN. Set it in your environment and retry.");
        process.exit(1);
    }

    const output = await replicate.run("openai/gpt-5", { input });


    let text = "";
    if (typeof output === "string") text = output;
    else if (Array.isArray(output)) text = output.join("");
    else if (output && typeof output.text === "string") text = output.text;
    else text = JSON.stringify(output ?? {});

    console.log(text);
} catch (err) {
    console.error("Replicate run() error:", err?.message || err);
    process.exit(1);
}
