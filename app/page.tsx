"use client";

import { useMemo } from "react";
import { BOT_PERSONALITIES, type BotPersonality } from "@/lib/personalities";

export default function Home() {
  const personalities = useMemo(() => BOT_PERSONALITIES, []);
  return (
    <div className="min-h-screen w-full bg-background text-foreground">
      <div className="mx-auto max-w-5xl p-6 md:p-10">
        <header className="mb-6">
          <h1 className="text-2xl md:text-3xl font-semibold">Why-Buddy • Personality Library</h1>
          <p className="text-sm text-muted-foreground mt-1">This branch focuses only on defining personalities.</p>
        </header>
        <section className="mb-8">
          <h2 className="text-lg font-medium mb-3">Personalities</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {personalities.map((p) => (
              <ReadOnlyCard key={p.id} personality={p} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function ReadOnlyCard({ personality }: { personality: BotPersonality }) {
  return (
    <div className="text-left rounded-xl border p-4">
      <div className="flex items-center gap-3 mb-2">
        <span className="text-2xl leading-none">{personality.avatar}</span>
        <div>
          <div className="font-medium">{personality.name}</div>
          <div className="text-xs opacity-70">{personality.role}</div>
        </div>
      </div>
      <p className="text-sm opacity-80">{personality.description}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {personality.specializations.slice(0, 4).map((tag) => (
          <span key={tag} className="text-[11px] rounded-full border border-border px-2 py-0.5 opacity-80">
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
