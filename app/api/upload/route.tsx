import { NextResponse } from "next/server";

export async function POST() {
  const id = crypto.randomUUID();
  // simulate small processing delay client-side; here we just return "processing"
  return NextResponse.json({
    id,
    name: "Lecture.pdf",
    type: "pdf",
    pageCount: 12,
    status: "processing",
  });
}
