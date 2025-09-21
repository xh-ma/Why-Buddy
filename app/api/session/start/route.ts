import { NextResponse } from "next/server";
import { createSession } from "../../_session";

export async function POST(req: Request) {
  const { topic, agents } = await req.json();
  if (!topic || !agents?.length) return NextResponse.json({ error:"topic + agents required" }, { status:400 });
  const s = createSession(topic, agents);
  return NextResponse.json({ sessionId: s.id });
}
