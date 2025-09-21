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
import { getPersonalityById } from "@/lib/personalities";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";


type ServerPersonaId = "beginner" | "skeptic" | "coach-mentor" | "humorist";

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
    personaId?: ServerPersonaId;
    text: string;
    cites?: { fileId: string; page: number; label?: string }[];
    ts: number;
};

function metaFor(id?: string) {
    const p = id ? getPersonalityById(id) : undefined;
    return {
        label: p?.name ?? (id ?? "Buddy"),
        initial: (p?.name?.[0] ?? id?.[0] ?? "A").toUpperCase(),
        dotClass:
            id?.includes("beginner") ? "bg-teal-500" :
                id?.includes("skeptic") ? "bg-amber-500" :
                    id?.includes("coach") ? "bg-violet-500" :
                        id?.includes("humor") ? "bg-lime-500" : "bg-muted-foreground",
    };
}

function guessType(name: string): FileRef["type"] {
    const ext = name.split(".").pop()?.toLowerCase();
    if (ext === "pdf") return "pdf";
    if (["png", "jpg", "jpeg", "gif", "webp"].includes(ext ?? "")) return "image";
    return "txt";
}

export default function SessionPage() {
    const { id } = useParams<{ id: string }>();
    const sp = useSearchParams();

    const serverIds = useMemo<ServerPersonaId[]>(
        () => (sp.get("p")?.split(",").filter(Boolean) as ServerPersonaId[] ?? ["beginner", "skeptic", "coach-mentor"]).slice(0, 4),
        [sp]
    );

    const [topic, setTopic] = useState(sp.get("topic") ?? "Untitled");
    const [files, setFiles] = useState<FileRef[]>([]);
    const [messages, setMessages] = useState<Msg[]>([]);
    const [input, setInput] = useState("");
    const [sending, setSending] = useState(false);
    const [mentionOpen, setMentionOpen] = useState(false);
    const [mentionQuery, setMentionQuery] = useState("");

    const mentionOptions = serverIds.map(pid => {
        const p = getPersonalityById(pid)!;
        return { id: pid, handle: `@${(p.name || pid).toLowerCase().replace(/\s+/g, '')}`, label: p.name };
    });

    function checkMention(val: string) {
        // detect trailing token that begins with '@'
        const m = val.match(/(^|\s)@([a-zA-Z0-9_-]{0,32})$/);
        if (m) {
            setMentionQuery(m[2].toLowerCase());
            setMentionOpen(true);
        } else {
            setMentionOpen(false);
        }
    }

    function insertHandle(handle: string) {
        setInput(prev => prev.replace(/@([a-zA-Z0-9_-]{0,32})?$/, `@${handle} `));
        setMentionOpen(false);
    }

    // Upload input ref
    const fileInputRef = useRef<HTMLInputElement>(null);
    function onPickFiles(e: React.ChangeEvent<HTMLInputElement>) {
        const list = Array.from(e.target.files ?? []);
        list.forEach((file) => mockUpload(file.name));
        e.currentTarget.value = "";
    }

    // Smooth auto-scroll
    const endRef = useRef<HTMLDivElement | null>(null);
    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, [messages.length, sending]);

    async function mockUpload(name: string) {
        // still mocked: just add the item and mark ready after 2s
        const f: FileRef = {
            id: crypto.randomUUID(),
            name,
            type: guessType(name),
            pageCount: undefined,
            status: "processing",
        };
        setFiles((prev) => [...prev, f]);
        setTimeout(() => {
            setFiles((prev) => prev.map(x => x.id === f.id ? { ...x, status: "ready" } : x));
        }, 2000);
    }

    async function send() {
        const text = input.trim();
        if (!text) return;

        const userMsg: Msg = { id: crypto.randomUUID(), role: "user", text, ts: Date.now() };
        setMessages((prev) => [...prev, userMsg]);
        setInput("");
        setSending(true);

        const chatHistory = messages
            .filter((m) => m.role === "buddy" && m.personaId)
            .slice(-6)
            .map((m) => ({ botId: m.personaId!, message: m.text }));

        const res = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message: text,
                activeBots: serverIds,
                chatHistory,
            }),
        });

        if (res.ok) {
            const data = await res.json();
            const replies = (data.results ?? []).map((r: any, i: number) => ({
                id: `${Date.now()}-${i}`,
                role: "buddy" as const,
                personaId: r.botId as ServerPersonaId,
                text: r.message,
                ts: Date.now() + i * 400,
                cites: [],
            }));
            replies.forEach((m: Msg, i: number) =>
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
                        Upload slides/notes/images; buddies can cite pages/snippets later.
                    </p>

                    <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        multiple
                        accept=".pdf,.txt,.md,.png,.jpg,.jpeg,.gif,.webp"
                        onChange={onPickFiles}
                    />

                    <div className="mt-4 flex gap-2">
                        <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
                            <Upload className="mr-2 h-4 w-4" />
                            Upload
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => mockUpload("Bayes_lecture.pdf")}>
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
                                                <div className="truncate text-sm font-medium">{f.name.slice(0, 24)}{f.name.length > 24 ? "…" : ""}</div>
                                                <div className="text-xs text-muted-foreground">
                                                    {f.type.toUpperCase()} {f.pageCount ? `• ${f.pageCount} pages` : ""}
                                                </div>
                                            </div>
                                            <Badge variant={f.status === "ready" ? "default" : "secondary"}>{f.status}</Badge>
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
                            {serverIds.map((pid) => {
                                const m = metaFor(pid);
                                return (
                                    <Badge key={pid} className="gap-1">
                                        <span className={`inline-block h-2 w-2 rounded-full ${m.dotClass}`} />
                                        {m.label}
                                    </Badge>
                                );
                            })}
                        </div>
                    </header>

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
                                                {metaFor(m.personaId).initial}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="max-w-[75%]">
                                            <div className="text-xs text-muted-foreground mb-0.5">
                                                {metaFor(m.personaId).label}
                                            </div>
                                            <div className="rounded-2xl bg-muted px-3 py-2 text-sm">
                                                {m.text}
                                                {!!m.cites?.length && (
                                                    <div className="mt-2 flex flex-wrap gap-1">
                                                        {m.cites!.map((c, i) => (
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

                            {sending && <div className="text-xs text-muted-foreground">Buddy is typing…</div>}
                            <div ref={endRef} />
                        </div>
                        <ScrollBar orientation="vertical" />
                    </ScrollArea>

                    <footer className="p-3 border-t flex-shrink-0">
                        <div className="relative">
                            {/* Fully controlled: open only when typing @ */}
                            <Popover open={mentionOpen} onOpenChange={() => { }}>
                                {/* We still need a trigger element for positioning, but we DON'T let it toggle */}
                                <PopoverTrigger asChild>
                                    <div className="flex gap-2">
                                        <Input
                                            value={input}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setInput(val);
                                                checkMention(val); // <-- opens only when trailing @... matches
                                            }}
                                            onFocus={() => setMentionOpen(false)} // prevent auto-open on focus
                                            placeholder="Explain… (tip: try @skeptic or @mentor)"
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter" && !e.shiftKey && !mentionOpen) {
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
                                </PopoverTrigger>

                                <PopoverContent className="p-0 w-[260px]" side="top" align="start">
                                    <Command filter={(value, search) => (value.includes(search) ? 1 : 0)}>
                                        <CommandInput
                                            placeholder="Mention…"
                                            value={mentionQuery}
                                            onValueChange={setMentionQuery}
                                        />
                                        <CommandEmpty>No buddy found.</CommandEmpty>
                                        <CommandGroup heading="Buddies">
                                            {mentionOptions
                                                .filter((o) => o.handle.includes(mentionQuery))
                                                .map((o) => (
                                                    <CommandItem
                                                        key={o.id}
                                                        value={o.handle}
                                                        onSelect={() => insertHandle(o.handle.slice(1))}
                                                    >
                                                        {/* FIX: template string for the color dot */}
                                                        <span
                                                            className={`mr-2 inline-block h-2 w-2 rounded-full ${metaFor(o.id).dotClass}`}
                                                        />
                                                        {o.handle}{" "}
                                                        <span className="ml-2 text-xs text-muted-foreground">
                                                            ({o.label})
                                                        </span>
                                                    </CommandItem>
                                                ))}
                                        </CommandGroup>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                        </div>
                    </footer>


                </section>
            </div>
        </main>
    );
}