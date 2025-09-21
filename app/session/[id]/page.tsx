"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Paperclip, Send, Upload } from "lucide-react";

type PersonaId = "beginner" | "skeptic" | "coach" | "humor";

type FileRef = {
    id: string;
    name: string;
    type: "pdf" | "txt" | "image";
    pageCount?: number;
    status: "uploaded" | "processing" | "ready";
};

type Msg = {
    id: string;
    role: "user" | "buddy";
    personaId?: PersonaId;
    text: string;
    cites?: { fileId: string; page: number; label?: string }[];
    ts: number;
};

const PERSONA_META: Record<
    PersonaId,
    { label: string; color: string; initial: string }
> = {
    beginner: { label: "Beginner", color: "bg-teal-500", initial: "B" },
    skeptic: { label: "Skeptic", color: "bg-amber-500", initial: "S" },
    coach: { label: "Coach", color: "bg-violet-500", initial: "C" },
    humor: { label: "Humor", color: "bg-lime-500", initial: "H" },
};

function guessType(name: string): FileRef["type"] {
    const ext = name.split(".").pop()?.toLowerCase();
    if (ext === "pdf") return "pdf";
    if (["png", "jpg", "jpeg", "gif", "webp"].includes(ext ?? "")) return "image";
    return "txt";
}

export default function SessionPage() {
    const { id } = useParams<{ id: string }>();
    const sp = useSearchParams();

    // Personas (optional ?p=beginner,skeptic,coach,humor)
    const selectedPersonas = useMemo<PersonaId[]>(
        () =>
            ((sp.get("p")?.split(",").filter(Boolean) as PersonaId[]) ??
                ["beginner", "skeptic", "coach"]).slice(0, 4),
        [sp]
    );

    const [topic, setTopic] = useState(sp.get("topic") ?? "Untitled");
    const [files, setFiles] = useState<FileRef[]>([]);
    const [messages, setMessages] = useState<Msg[]>([]);
    const [input, setInput] = useState("");
    const [sending, setSending] = useState(false);

    // Upload input ref (reliable click)
    const fileInputRef = useRef<HTMLInputElement>(null);
    function onPickFiles(e: React.ChangeEvent<HTMLInputElement>) {
        const list = Array.from(e.target.files ?? []);
        list.forEach((file) => mockUpload(file.name));
        e.currentTarget.value = "";
    }

    // Smooth auto-scroll inside ScrollArea
    const endRef = useRef<HTMLDivElement | null>(null);
    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, [messages.length, sending]);

    async function mockUpload(name: string) {
        const res = await fetch("/api/upload", { method: "POST" });
        if (!res.ok) return;
        const meta = (await res.json()) as FileRef;

        const f: FileRef = {
            ...meta,
            name: name || meta.name,
            type: guessType(name || meta.name),
        };
        setFiles((prev) => [...prev, f]);

        // simulate processing
        setTimeout(() => {
            setFiles((prev) =>
                prev.map((x) => (x.id === f.id ? { ...x, status: "ready" } : x))
            );
        }, 2000);
    }

    async function send() {
        const text = input.trim();
        if (!text) return;

        const userMsg: Msg = {
            id: crypto.randomUUID(),
            role: "user",
            text,
            ts: Date.now(),
        };
        setMessages((prev) => [...prev, userMsg]);
        setInput("");
        setSending(true);

        const res = await fetch("/api/message", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                topic,
                userText: text,
                personaIds: selectedPersonas,
            }),
        });

        if (res.ok) {
            const replies = (await res.json()) as Msg[];
            replies.forEach((m, i) =>
                setTimeout(() => setMessages((prev) => [...prev, m]), i * 350)
            );
        }
        setSending(false);
    }

    return (
        <main className="min-h-screen px-6 py-8">
            <div className="w-full max-w-6xl mx-auto grid gap-6 md:grid-cols-[300px_1fr] h-[calc(100vh-4rem)]">
                {/* LEFT PANE — Materials */}
                <aside className="rounded-xl border p-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold">Materials</h2>
                        <Badge variant="outline">
                            {files.filter((f) => f.status === "ready").length}/{files.length} ready
                        </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                        Upload slides/notes/images; buddies can cite pages/snippets.
                    </p>

                    {/* Hidden input + programmatic click */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        multiple
                        accept=".pdf,.txt,.md,.png,.jpg,.jpeg,.gif,.webp"
                        onChange={onPickFiles}
                    />

                    <div className="mt-4 flex gap-2">
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <Upload className="mr-2 h-4 w-4" />
                            Upload
                        </Button>

                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => mockUpload("Bayes_lecture.pdf")}
                        >
                            <Paperclip className="mr-2 h-4 w-4" />
                            Quick add demo
                        </Button>
                    </div>

                    <div className="mt-4">
                        <ScrollArea className="h-[360px] pr-2">
                            <div className="grid gap-2">
                                {files.length === 0 && (
                                    <Card className="p-3 text-sm text-muted-foreground">
                                        No files yet. Upload a PDF or use “Quick add demo”.
                                    </Card>
                                )}
                                {files.map((f) => (
                                    <Card key={f.id} className="p-3">
                                        <div className="flex items-center justify-between">
                                            <div className="min-w-0">
                                                <div className="truncate text-sm font-medium">
                                                    {f.name.slice(0, 10)}…
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    {f.type.toUpperCase()}{" "}
                                                    {f.pageCount ? `• ${f.pageCount} pages` : ""}
                                                </div>
                                            </div>
                                            <Badge
                                                variant={f.status === "ready" ? "default" : "secondary"}
                                            >
                                                {f.status}
                                            </Badge>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                            <ScrollBar orientation="vertical" />
                        </ScrollArea>
                    </div>
                </aside>

                {/* RIGHT PANE — Chat */}
                <section className="rounded-xl border flex flex-col h-full">
                    <header className="p-4 border-b flex items-center justify-between gap-3 flex-shrink-0">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold">Topic</span>
                            <Input
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                className="h-8 w-[18rem] max-w-[60vw]"
                                placeholder="Bayes’ theorem"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            {selectedPersonas.map((p) => (
                                <Badge key={p} className="gap-1">
                                    <span
                                        className={`inline-block h-2 w-2 rounded-full ${PERSONA_META[p].color}`}
                                    />
                                    {PERSONA_META[p].label}
                                </Badge>
                            ))}
                        </div>
                    </header>

                    {/* Chat timeline with ScrollArea */}
                    <ScrollArea className="flex-1">
                        <div className="p-4 space-y-3 pr-3">
                            {messages.length === 0 && (
                                <Card className="p-4 text-sm text-muted-foreground">
                                    Start by uploading a slide deck (optional) and typing your explanation on the right.
                                </Card>
                            )}

                            {messages.map((m) =>
                                m.role === "user" ? (
                                    <div key={m.id} className="flex justify-end">
                                        <div className="max-w-[75%] rounded-2xl bg-primary text-primary-foreground px-3 py-2 text-sm">
                                            {m.text}
                                        </div>
                                    </div>
                                ) : (
                                    <div key={m.id} className="flex items-start gap-2">
                                        <Avatar className="h-7 w-7">
                                            <AvatarFallback className="text-[10px] bg-muted">
                                                {m.personaId ? PERSONA_META[m.personaId].initial : "A"}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="max-w-[75%]">
                                            <div className="text-xs text-muted-foreground mb-0.5">
                                                {m.personaId ? PERSONA_META[m.personaId].label : "Buddy"}
                                            </div>
                                            <div className="rounded-2xl bg-muted px-3 py-2 text-sm">
                                                {m.text}
                                                {m.cites && m.cites.length > 0 && (
                                                    <div className="mt-2 flex flex-wrap gap-1">
                                                        {m.cites.map((c, i) => (
                                                            <Badge key={i} variant="outline" className="text-[10px]">
                                                                {c.label ?? `p.${c.page}`}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )
                            )}

                            {sending && (
                                <div className="text-xs text-muted-foreground">
                                    Buddy is typing…
                                </div>
                            )}
                            <div ref={endRef} />
                        </div>
                        <ScrollBar orientation="vertical" />
                    </ScrollArea>

                    {/* Composer */}
                    <footer className="p-3 border-t flex-shrink-0">
                        <div className="flex gap-2">
                            <Input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Explain the concept in your own words…"
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && !e.shiftKey) {
                                        e.preventDefault();
                                        send();
                                    }
                                }}
                            />
                            <Button onClick={send} disabled={!input.trim()}>
                                <Send className="mr-2 h-4 w-4" />
                                Send
                            </Button>
                        </div>
                    </footer>
                </section>
            </div>
        </main>
    );
}
