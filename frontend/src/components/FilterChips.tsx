"use client";

import { cn } from "@/lib/utils";

interface FilterChipsProps {
    source: "all" | "linkedin" | "indeed";
    onSourceChange: (source: "all" | "linkedin" | "indeed") => void;
}

export function FilterChips({ source, onSourceChange }: FilterChipsProps) {
    const sources = [
        { value: "all", label: "All Sources" },
        { value: "linkedin", label: "LinkedIn" },
        { value: "indeed", label: "Indeed" },
    ] as const;

    return (
        <div className="border-b border-border/50 bg-background">
            <div className="max-w-7xl mx-auto px-5 py-2 flex items-center gap-4">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Filtered By</span>
                <div className="flex gap-1">
                    {sources.map((s) => (
                        <button
                            key={s.value}
                            onClick={() => onSourceChange(s.value)}
                            className={cn(
                                "px-3 py-1 rounded-md text-xs font-medium transition-colors border",
                                source === s.value
                                    ? "bg-primary/10 border-primary/20 text-primary"
                                    : "bg-transparent border-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                            )}
                        >
                            {s.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
