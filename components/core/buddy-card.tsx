"use client";


import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { type ReactNode } from "react";


export interface BuddyCardProps {
    id: string;
    title: string;
    description: string;
    icon: ReactNode;
    color: {
        base: string; // e.g. "teal"
        ring: string; // e.g. "ring-teal-500"
        bg: string; // e.g. "bg-teal-50 dark:bg-teal-950/30"
    };
    selected?: boolean;
    disabled?: boolean;
    onToggle: (id: string) => void;
}


export default function BuddyCard({ id, title, description, icon, color, selected, disabled, onToggle }: BuddyCardProps) {
    return (
        <button
            type="button"
            onClick={() => onToggle(id)}
            disabled={disabled && !selected}
            className={cn(
                "text-left w-full",
                disabled && !selected ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
            )}
            aria-pressed={selected}
        >
            <Card
                className={cn(
                    "h-full min-h-[160px] transition-all border-muted-foreground/10 hover:shadow-sm",
                    selected && cn("ring-2", color.ring, color.bg)
                )}
            >
                <CardHeader className="h-full flex flex-col gap-3">
                    <div className="flex items-start gap-3">
                        <div className={cn("h-10 w-10 rounded-xl grid place-items-center text-xl", selected ? color.bg : "bg-muted")}>
                            {icon}
                        </div>
                        <div className="flex-1">
                            <CardTitle className="text-base flex items-center gap-2">
                                {title}
                                {selected && <Badge variant="secondary">Selected</Badge>}
                            </CardTitle>
                            <CardDescription className="text-sm leading-snug mt-1">
                                {description}
                            </CardDescription>
                        </div>
                    </div>

                    {/* spacer keeps heights consistent even if descriptions differ */}
                    <div className="flex-1" />

                    {/* optional: tiny helper row (could hold tags later) */}
                    {/* <div className="text-xs text-muted-foreground">…</div> */}
                </CardHeader>
            </Card>
        </button>
    );
}