"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import BuddyCard from "@/components/core/buddy-card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { BookOpen, ShieldQuestion, GraduationCap, Laugh } from "lucide-react";

const CATALOG = [
  { id: "beginner", title: "Curious Beginner", description: "Asks plain why/how to force clarity.", icon: <BookOpen className="h-5 w-5" />, color: { base: "teal", ring: "ring-teal-500", bg: "bg-teal-50 dark:bg-teal-950/30" } },
  { id: "skeptic", title: "Productive Skeptic", description: "Probes assumptions and edge cases.", icon: <ShieldQuestion className="h-5 w-5" />, color: { base: "amber", ring: "ring-amber-500", bg: "bg-amber-50 dark:bg-amber-950/30" } },
  { id: "coach", title: "TA Coach", description: "Synthesizes, suggests next steps, scaffolds.", icon: <GraduationCap className="h-5 w-5" />, color: { base: "violet", ring: "ring-violet-500", bg: "bg-violet-50 dark:bg-violet-950/30" } },
  { id: "humor", title: "Humor Buddy", description: "Light, on-topic analogies to make ideas stick.", icon: <Laugh className="h-5 w-5" />, color: { base: "lime", ring: "ring-lime-500", bg: "bg-lime-50 dark:bg-lime-950/30" } },
] as const;

type PersonaId = typeof CATALOG[number]["id"];

export default function HomePage() {
  const router = useRouter();
  const [selected, setSelected] = useState<PersonaId[]>(["beginner", "skeptic", "coach"]);
  const [topic, setTopic] = useState("");
  const limit = 4;

  const count = selected.length;
  const canAddMore = count < limit;

  const toggle = (id: PersonaId) => {
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : canAddMore ? [...prev, id] : prev
    );
  };

  const disabledIds = useMemo(
    () => (canAddMore ? new Set<string>() : new Set(CATALOG.map(c => c.id).filter(id => !selected.includes(id)))),
    [canAddMore, selected]
  );

  async function start() {
    const topicClean = (topic || "Untitled").trim();
    // create a mock session id (or call your /api/session if you prefer)
    const res = await fetch("/api/session", { method: "POST" });
    if (!res.ok) return;
    const { id } = await res.json();
  
    const qs = new URLSearchParams({
      p: selected.join(","),            // buddies
      topic: topicClean,                // initial topic
    });
  
    router.push(`/session/${id}?${qs.toString()}`);
  }

  return (
    <main className="min-h-screen grid place-items-center px-6">
      <div className="w-full max-w-6xl">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Choose agent profiles</h1>
            <p className="text-sm text-muted-foreground">Pick up to four buddies for this study group.</p>
          </div>
          <div className="text-sm text-muted-foreground">
            Selected: <Badge variant="outline">{count}/{limit}</Badge>
          </div>
        </div>

        <Separator className="my-6" />

        <section
          aria-label="Buddy choices"
          className="grid gap-4 grid-cols-1 md:grid-cols-2 auto-rows-fr"
        >
          {CATALOG.map((c) => (
            <div key={c.id} className="h-full">
              <BuddyCard
                id={c.id}
                title={c.title}
                description={c.description}
                icon={c.icon}
                color={c.color}
                selected={selected.includes(c.id)}
                disabled={disabledIds.has(c.id)}
                onToggle={(id) => toggle(id as PersonaId)}
              />
            </div>
          ))}
        </section>

        {/* action row */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-muted-foreground">Tip: Humor Buddy can be one of the four.</div>
          <div className="flex items-center gap-3">
            <Input
              placeholder="Topic (e.g., Bayes' theorem)"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-[22rem] max-w-full"
            />
            <Button onClick={start} disabled={count === 0}>Start</Button>
          </div>
        </div>
      </div>
    </main>
  );
}
