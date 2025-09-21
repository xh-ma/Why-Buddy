import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const id = crypto.randomUUID();
  const { personaIds = ["beginner", "skeptic", "coach"], topic = "Untitled" } = body ?? {};

  // return only what the next page needs for now
  return NextResponse.json({ id, topic, personaIds });
}