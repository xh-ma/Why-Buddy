import { NextRequest, NextResponse } from "next/server";
import { BOT_PERSONALITIES, getPersonalityById } from "@/lib/personalities";
import { generateBotReply } from "@/lib/server/replicate";
import { computeTargetBotIds, parseMentions } from "@/lib/mentions";

export async function POST(req: NextRequest) {
    try {
        const { message, activeBots = BOT_PERSONALITIES.map(b => b.id), chatHistory = [] } = await req.json();
        if (!message || typeof message !== "string") {
            return NextResponse.json({ error: "Missing 'message'" }, { status: 400 });
        }

        const targetIds = computeTargetBotIds(message, activeBots);
        const { textWithoutMentions } = parseMentions(message);

        const bots = targetIds.map((id: string) => getPersonalityById(id)).filter(Boolean);

        const results = await Promise.all(
            bots.map(async (bot) => {
                const { message: reply } = await generateBotReply({
                    personality: bot!,
                    userMessage: textWithoutMentions,   // <-- cleaner prompt
                    activeBots: activeBots as string[],
                    chatHistory,
                });
                return { botId: bot!.id, message: reply, timestamp: new Date().toISOString() };
            })
        );

        return NextResponse.json({ success: true, results });
    } catch (err: any) {
        console.error("chat route error:", err);
        return NextResponse.json(
            { success: false, error: err?.message || String(err) },
            { status: 500 }
        );
    }
}
