import { NextRequest, NextResponse } from "next/server";
import { BOT_PERSONALITIES, getPersonalityById } from "@/lib/personalities";
import { generateBotReply } from "@/lib/server/replicate";

export async function POST(req: NextRequest) {
  try {
    const { message, activeBots = BOT_PERSONALITIES.map(b => b.id), chatHistory = [] } = await req.json();
    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Missing 'message'" }, { status: 400 });
    }

    const bots = activeBots
      .map((id: string) => getPersonalityById(id))
      .filter(Boolean);

    const results = await Promise.all(
      bots.map(async (bot: ReturnType<typeof getPersonalityById>) => {
        const { message: reply } = await generateBotReply({
          personality: bot!,
          userMessage: message,
          activeBots: activeBots as string[],
          chatHistory,
        });
        return { botId: bot!.id, message: reply, timestamp: new Date().toISOString() };
      })
    );

    return NextResponse.json({ success: true, results });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || String(err) }, { status: 500 });
  }
}
