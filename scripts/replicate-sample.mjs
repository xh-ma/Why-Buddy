import Replicate from "replicate";
const model = "openai/gpt-5";

const wantsHelp = process.argv.includes("--help") || process.argv.includes("-h");
const topic = process.argv[2] ?? "the chain rule in calculus";

if (wantsHelp) {
    console.log(`Why-Buddy study sample\n\nUsage:\n  node scripts/replicate-sample.mjs [topic]\n\nExamples (PowerShell):\n  node scripts/replicate-sample.mjs "limits in calculus"\n  node scripts/replicate-sample.mjs "binary search"\n\nNotes:\n- Streams replies from all 4 bots: Beginner, Skeptic, Coach/Mentor, Humorist.\n- Requires REPLICATE_API_TOKEN in your environment.\n`);
    process.exit(0);
}

if (!process.env.REPLICATE_API_TOKEN) {
    console.error("Missing REPLICATE_API_TOKEN. Set it in your environment and retry.");
    process.exit(1);
}

const replicate = new Replicate();

const bots = [
    {
        id: "beginner",
        label: "Ben — Beginner",
        hint: "Explain like I'm new to this. Use very simple language and a tiny example.",
        cfg: { temperature: 0.8, max_tokens: 300, top_p: 0.9 },
    },
    {
        id: "skeptic",
        label: "Skye — Skeptic",
        hint: "Challenge assumptions, list edge cases, and ask for brief evidence.",
        cfg: { temperature: 0.4, max_tokens: 350, top_p: 0.9 },
    },
    {
        id: "coach-mentor",
        label: "Mentor — Coach/Mentor",
        hint: "Give a short plan with 2-3 steps and 1 reflection question.",
        cfg: { temperature: 0.6, max_tokens: 400, top_p: 0.9 },
    },
    {
        id: "humorist",
        label: "Jules — Humorist",
        hint: "Use a light pun or playful analogy; stay correct and concise.",
        cfg: { temperature: 0.85, max_tokens: 320, top_p: 0.92 },
    },
];

function buildPrompt(botLabel, hint, topic) {
    return `You are a study buddy (${botLabel}).\nTopic: ${topic}.\nGoal: Helpful, correct, concise explanation for learning.\nStyle: ${hint}\n\nFormat:\n1) Short explanation (4-6 sentences max)\n2) One tiny example\n3) One practice question for me to try`;
}

async function streamOnce({ label, hint, cfg }) {
    const input = {
        prompt: buildPrompt(label, hint, topic),
        temperature: cfg.temperature,
        top_p: cfg.top_p,
        max_tokens: cfg.max_tokens,
    };

    console.log("\n==================================================");
    console.log(label.toUpperCase());
    console.log("==================================================\n");

    let printedAny = false;
    try {
        for await (const event of replicate.stream(model, { input })) {
            if (typeof event === "string") {
                process.stdout.write(event);
                printedAny = true;
                continue;
            }
            if (event && typeof event === "object") {
                if (typeof event.output === "string") {
                    process.stdout.write(event.output);
                    printedAny = true;
                    continue;
                }
                if (event.event === "output" && typeof event.data === "string") {
                    process.stdout.write(event.data);
                    printedAny = true;
                    continue;
                }
            }
        }
    } catch (err) {
        console.error("Replicate stream error:", err?.message || err);
        return;
    }

    if (!printedAny) {
        console.error("No output received from Replicate stream.");
    } else {
        process.stdout.write("\n");
    }
}

// Run all four bots sequentially
(async () => {
    for (const bot of bots) {
        // eslint-disable-next-line no-await-in-loop
        await streamOnce(bot);
    }
})();
