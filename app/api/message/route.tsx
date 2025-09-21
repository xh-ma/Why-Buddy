import { NextResponse } from "next/server";

const personaReply: Record<string, (topic: string, userText: string) => string> = {
  beginner: (t) => `In simple words, what does "${t}" mean here? And why is that step needed?`,
  skeptic:  (t) => `If an assumption about "${t}" is wrong, how would your reasoning change? Give one edge case.`,
  coach:    (t) => `Clear: good structure. Improve: define one key term in "${t}". Practice: add a tiny numeric example.`,
  humor:    (t) => `If "${t}" were a meme, which one would it be (on-topic, brief)?`,
};

export async function POST(req: Request) {
  const { personaIds = ["beginner", "skeptic", "coach"], topic, userText } = await req.json();

  const replies = (personaIds as string[]).slice(0, 4).map((pid: string, i: number) => ({
    id: `${Date.now()}-${i}`,
    role: "buddy",
    personaId: pid,
    text: personaReply[pid]?.(topic, userText) ?? "…",
    cites: Math.random() < 0.5 ? [{ fileId: "file1", page: 8, label: "Slide 8" }] : [],
    ts: Date.now() + i * 400,
  }));

  await new Promise((r) => setTimeout(r, 500));
  return NextResponse.json(replies);
}
