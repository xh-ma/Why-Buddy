"use client";
import { useState } from "react";

export default function Page() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [log, setLog] = useState<string[]>([]);

  async function startSession() {
    const r = await fetch("/api/session/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic: "Linear Transformations",
        agents: ["beginner", "skeptic", "coach"],
      }),
    });
    const j = await r.json();
    setSessionId(j.sessionId);
    setLog((l) => [...l, `Session started: ${j.sessionId}`]);
  }

  async function sendMessage() {
    if (!sessionId) {
      alert("Start a session first!");
      return;
    }
    const r = await fetch("/api/session/turn", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        user_message: input,
      }),
    });
    const j = await r.json();
    setLog((l) => [
      ...l,
      `You: ${input}`,
      ...j.agent_replies.map((a: any) => `${a.agent}: ${a.text}`),
      `Gap Detector: ${j.gap_report}`,
    ]);
    setInput("");
  }

  return (
    <main className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Why Buddy Test Page</h1>
      {!sessionId && (
        <button
          className="px-4 py-2 bg-black text-white rounded"
          onClick={startSession}
        >
          Start Session
        </button>
      )}

      {sessionId && (
        <>
          <div className="flex gap-2">
            <input
              className="border flex-1 px-2"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your teaching message..."
            />
            <button
              className="px-4 py-2 bg-black text-white rounded"
              onClick={sendMessage}
            >
              Send
            </button>
          </div>

          <div className="border p-3 h-64 overflow-auto bg-gray-50">
            {log.map((line, i) => (
              <p key={i} className="text-sm mb-1">
                {line}
              </p>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
